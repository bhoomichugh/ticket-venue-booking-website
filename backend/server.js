const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ─── AUTH ─────────────────────────────────────────────────────────────────────

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

  const user = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password);
  if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

  const badges = db.prepare('SELECT badge FROM badges WHERE userId = ?').all(user.id).map(b => b.badge);
  const { password: _, ...safeUser } = user;
  res.json({ user: { ...safeUser, badges } });
});

app.post('/api/auth/signup', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ error: 'All fields are required.' });

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) return res.status(409).json({ error: 'Account already exists.' });

  const result = db.prepare(
    'INSERT INTO users (username, email, password, role, level, bookingStreak, points) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(username, email, password, 'user', 1, 0, 0);

  db.prepare('INSERT INTO badges (userId, badge) VALUES (?, ?)').run(result.lastInsertRowid, 'Newcomer');

  const newUser = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  const { password: _, ...safeUser } = newUser;
  res.status(201).json({ user: { ...safeUser, badges: ['Newcomer'] } });
});

// ─── EVENTS ───────────────────────────────────────────────────────────────────

app.get('/api/events', (req, res) => {
  const { mood, category, search } = req.query;
  let query = 'SELECT * FROM events WHERE 1=1';
  const params = [];

  if (mood)   { query += ' AND mood = ?';                params.push(mood); }
  if (category) { query += ' AND category = ?';          params.push(category); }
  if (search) {
    query += ' AND (title LIKE ? OR venue LIKE ? OR language LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const events = db.prepare(query).all(...params);
  res.json(events.map(e => ({ ...e, popular: !!e.popular })));
});

app.get('/api/events/:id', (req, res) => {
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json({ ...event, popular: !!event.popular });
});

app.get('/api/events/:id/price-prediction', (req, res) => {
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  const currentPrice = event.popular ? Math.round(event.basePrice * 1.15) : event.basePrice;
  res.json({
    eventId: event.id,
    prediction: {
      current: currentPrice,
      trend: event.popular ? 'up' : 'stable',
      suggestion: event.popular
        ? 'Book now! Prices are rising due to high demand.'
        : 'Prices are stable. You can book anytime this week.',
    },
  });
});

app.get('/api/events/:id/seats', (req, res) => {
  const seats = db.prepare('SELECT * FROM event_seats WHERE eventId = ?').all(req.params.id);
  res.json({ eventId: req.params.id, seats: seats.map(s => ({ id: s.seatId, row: s.row, column: s.col, status: s.status, heat: s.heat })) });
});

// ─── BOOKINGS ─────────────────────────────────────────────────────────────────

app.post('/api/bookings', (req, res) => {
  const { userId, eventId, seats, amount } = req.body;

  if (!userId || !eventId || !seats || !seats.length || !amount) {
    return res.status(400).json({ error: 'userId, eventId, seats, and amount are required.' });
  }

  // Check event exists
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  // Check all seats are available
  const rows = ['A','B','C','D','E','F','G','H','I','J'];
  for (const seat of seats) {
    const seatRow = db.prepare('SELECT * FROM event_seats WHERE eventId = ? AND seatId = ?').get(eventId, seat);
    if (!seatRow || seatRow.status === 'booked') {
      return res.status(409).json({ error: `Seat ${seat} is already booked.` });
    }
  }

  // Generate booking ID
  const bookingId = 'SP-' + Math.floor(10000 + Math.random() * 90000);
  const date = new Date().toISOString().slice(0, 10);

  const createBooking = db.transaction(() => {
    db.prepare(
      'INSERT INTO bookings (id, userId, eventId, amount, date, status) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(bookingId, userId, eventId, amount, date, 'confirmed');

    for (const seat of seats) {
      db.prepare('INSERT INTO booking_seats (bookingId, seat) VALUES (?, ?)').run(bookingId, seat);
      db.prepare("UPDATE event_seats SET status = 'booked' WHERE eventId = ? AND seatId = ?").run(eventId, seat);
    }

    // Award points: 100 per seat
    db.prepare('UPDATE users SET points = points + ? WHERE id = ?').run(seats.length * 100, userId);
  });

  createBooking();

  res.status(201).json({
    booking: { id: bookingId, userId, eventId, seats, amount, date, status: 'confirmed' },
  });
});

app.get('/api/bookings', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId is required.' });

  const bookings = db.prepare(`
    SELECT b.*, e.title as eventTitle, e.venue, e.date as eventDate, e.poster
    FROM bookings b
    JOIN events e ON b.eventId = e.id
    WHERE b.userId = ?
    ORDER BY b.date DESC
  `).all(userId);

  const result = bookings.map(b => ({
    ...b,
    seats: db.prepare('SELECT seat FROM booking_seats WHERE bookingId = ?').all(b.id).map(s => s.seat),
  }));

  res.json(result);
});

// ─── PROFILE ──────────────────────────────────────────────────────────────────

app.get('/api/profile', (req, res) => {
  const userId = parseInt(req.query.userId) || 1;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const badges = db.prepare('SELECT badge FROM badges WHERE userId = ?').all(userId).map(b => b.badge);
  const { password: _, ...safeUser } = user;
  res.json({ ...safeUser, badges });
});

// ─── CATEGORIES ───────────────────────────────────────────────────────────────

app.get('/api/categories', (req, res) => {
  const cats = [
    { id: 'bollywood', label: 'Bollywood' },
    { id: 'south',     label: 'South Cinema' },
    { id: 'theater',   label: 'Theater & Plays' },
    { id: 'comedy',    label: 'Stand-up Comedy' },
    { id: 'concert',   label: 'Concerts' },
    { id: 'classical', label: 'Classical Arts' },
    { id: 'special',   label: 'Special Screenings' },
  ];
  const result = cats.map(c => ({
    ...c,
    count: db.prepare('SELECT COUNT(*) as n FROM events WHERE category = ?').get(c.id).n,
  }));
  res.json(result);
});

// ─── VENUES (Public) ──────────────────────────────────────────────────────────

app.get('/api/venues', (req, res) => {
  const { city, type, search } = req.query;
  let query = 'SELECT * FROM venues WHERE 1=1';
  const params = [];

  if (city)   { query += ' AND city = ?';     params.push(city); }
  if (type)   { query += ' AND type = ?';     params.push(type); }
  if (search) {
    query += ' AND (name LIKE ? OR city LIKE ? OR address LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const venues = db.prepare(query).all(...params);
  res.json(venues.map(v => ({ ...v, amenities: JSON.parse(v.amenities || '[]') })));
});

app.get('/api/venues/:id', (req, res) => {
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Venue not found' });

  // Find events at this venue (match by name substring)
  const events = db.prepare('SELECT * FROM events WHERE venue LIKE ?').all(`%${venue.name}%`);

  res.json({
    ...venue,
    amenities: JSON.parse(venue.amenities || '[]'),
    events: events.map(e => ({ ...e, popular: !!e.popular })),
  });
});

app.get('/api/venues/:id/stats', (req, res) => {
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Venue not found' });

  const events = db.prepare('SELECT id FROM events WHERE venue LIKE ?').all(`%${venue.name}%`);
  const eventIds = events.map(e => e.id);

  let totalBookings = 0;
  let totalRevenue = 0;
  let totalSeatsBooked = 0;
  let totalSeats = 0;

  for (const eid of eventIds) {
    const bk = db.prepare('SELECT COUNT(*) as n, COALESCE(SUM(amount),0) as rev FROM bookings WHERE eventId = ?').get(eid);
    totalBookings += bk.n;
    totalRevenue += bk.rev;
    const seatStats = db.prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status='booked' THEN 1 ELSE 0 END) as booked FROM event_seats WHERE eventId = ?").get(eid);
    totalSeats += seatStats.total;
    totalSeatsBooked += seatStats.booked;
  }

  const occupancyRate = totalSeats > 0 ? Math.round((totalSeatsBooked / totalSeats) * 100) : 0;

  res.json({
    venueId: venue.id,
    totalEvents: eventIds.length,
    totalBookings,
    totalRevenue,
    occupancyRate,
    capacity: venue.capacity,
  });
});

// ─── ADMIN ────────────────────────────────────────────────────────────────────

app.get('/api/admin/stats', (req, res) => {
  const totalUsers    = db.prepare('SELECT COUNT(*) as n FROM users').get().n;
  const totalBookings = db.prepare('SELECT COUNT(*) as n FROM bookings').get().n;
  const revenue       = db.prepare('SELECT COALESCE(SUM(amount),0) as s FROM bookings').get().s;
  const activeEvents  = db.prepare('SELECT COUNT(*) as n FROM events').get().n;

  // Revenue by day of week (last 7 bookings or summed)
  const weeklyRevenue = db.prepare(`
    SELECT date, SUM(amount) as total
    FROM bookings
    GROUP BY date
    ORDER BY date DESC
    LIMIT 7
  `).all().map(r => r.total).reverse();

  // Pad to 7 days if fewer
  while (weeklyRevenue.length < 7) weeklyRevenue.unshift(0);

  res.json({ totalUsers, totalBookings, revenue, activeEvents, revenueTrend: weeklyRevenue });
});

app.get('/api/admin/users', (req, res) => {
  const users = db.prepare('SELECT * FROM users').all();
  const result = users.map(u => ({
    username: u.username,
    email: u.email,
    role: u.role,
    level: u.level,
    totalBookings: db.prepare('SELECT COUNT(*) as n FROM bookings WHERE userId = ?').get(u.id).n,
    active: Math.random() > 0.3,
  }));
  res.json(result);
});

app.get('/api/admin/bookings', (req, res) => {
  const bookings = db.prepare(`
    SELECT b.id, u.username as user, e.title as event, b.amount, b.date, b.status
    FROM bookings b
    JOIN users u ON b.userId = u.id
    JOIN events e ON b.eventId = e.id
    ORDER BY b.date DESC
  `).all();

  const result = bookings.map(b => ({
    ...b,
    seats: db.prepare('SELECT seat FROM booking_seats WHERE bookingId = ?').all(b.id).map(s => s.seat),
  }));

  res.json(result);
});

// ─── ADMIN VENUES ─────────────────────────────────────────────────────────────

app.get('/api/admin/venues/analytics', (req, res) => {
  const venues = db.prepare('SELECT * FROM venues').all();
  const result = venues.map(v => {
    const events = db.prepare('SELECT id FROM events WHERE venue LIKE ?').all(`%${v.name}%`);
    const eventIds = events.map(e => e.id);
    let totalBookings = 0, totalRevenue = 0, totalSeatsBooked = 0, totalSeats = 0;
    for (const eid of eventIds) {
      const bk = db.prepare('SELECT COUNT(*) as n, COALESCE(SUM(amount),0) as rev FROM bookings WHERE eventId = ?').get(eid);
      totalBookings += bk.n;
      totalRevenue += bk.rev;
      const ss = db.prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status='booked' THEN 1 ELSE 0 END) as booked FROM event_seats WHERE eventId = ?").get(eid);
      totalSeats += ss.total;
      totalSeatsBooked += ss.booked;
    }
    return {
      ...v,
      amenities: JSON.parse(v.amenities || '[]'),
      totalEvents: eventIds.length,
      totalBookings,
      totalRevenue,
      occupancyRate: totalSeats > 0 ? Math.round((totalSeatsBooked / totalSeats) * 100) : 0,
    };
  });
  res.json(result);
});

app.post('/api/admin/venues', (req, res) => {
  const { name, address, city, state, type, capacity, amenities, image, phone, email, description, seatRows, seatCols } = req.body;
  if (!name || !address || !city) return res.status(400).json({ error: 'Name, address, and city are required.' });

  const result = db.prepare(`
    INSERT INTO venues (name, address, city, state, type, capacity, amenities, image, phone, email, description, seatRows, seatCols)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, address, city, state || '', type || 'theater', capacity || 120, JSON.stringify(amenities || []), image || '', phone || '', email || '', description || '', seatRows || 10, seatCols || 12);

  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ ...venue, amenities: JSON.parse(venue.amenities || '[]') });
});

app.put('/api/admin/venues/:id', (req, res) => {
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Venue not found' });

  const { name, address, city, state, type, capacity, amenities, image, phone, email, description, seatRows, seatCols } = req.body;

  db.prepare(`
    UPDATE venues SET name=?, address=?, city=?, state=?, type=?, capacity=?, amenities=?, image=?, phone=?, email=?, description=?, seatRows=?, seatCols=?
    WHERE id=?
  `).run(
    name || venue.name, address || venue.address, city || venue.city, state ?? venue.state,
    type || venue.type, capacity ?? venue.capacity, JSON.stringify(amenities || JSON.parse(venue.amenities || '[]')),
    image ?? venue.image, phone ?? venue.phone, email ?? venue.email, description ?? venue.description,
    seatRows ?? venue.seatRows, seatCols ?? venue.seatCols, req.params.id
  );

  const updated = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  res.json({ ...updated, amenities: JSON.parse(updated.amenities || '[]') });
});

app.delete('/api/admin/venues/:id', (req, res) => {
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Venue not found' });

  db.prepare('DELETE FROM venues WHERE id = ?').run(req.params.id);
  res.json({ message: 'Venue deleted successfully.' });
});

// ─── VENUE BOOKINGS (Private Events / Parties) ───────────────────────────────

app.post('/api/venue-bookings', (req, res) => {
  const { userId, venueId, purpose, guestCount, date, timeSlot, hours, notes } = req.body;

  if (!userId || !venueId || !date) {
    return res.status(400).json({ error: 'userId, venueId, and date are required.' });
  }

  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(venueId);
  if (!venue) return res.status(404).json({ error: 'Venue not found.' });
  if (!venue.bookable) return res.status(400).json({ error: 'This venue is not available for private hire.' });

  const resolvedHours = Math.max(1, parseInt(hours) || 4);
  const amount = venue.pricePerHour * resolvedHours;
  const bookingId = 'VB-' + Math.floor(10000 + Math.random() * 90000);
  const bookedDate = new Date().toISOString().slice(0, 10);

  db.prepare(`
    INSERT INTO venue_bookings (id, userId, venueId, purpose, guestCount, date, timeSlot, hours, amount, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)
  `).run(
    bookingId, userId, venueId,
    purpose || 'Private Event',
    parseInt(guestCount) || 50,
    date,
    timeSlot || 'Evening',
    resolvedHours,
    amount,
    notes || ''
  );

  // Award points: 200 per booking
  db.prepare('UPDATE users SET points = points + 200 WHERE id = ?').run(userId);

  res.status(201).json({
    booking: {
      id: bookingId, userId, venueId, venueName: venue.name,
      purpose: purpose || 'Private Event',
      guestCount: parseInt(guestCount) || 50,
      date, timeSlot: timeSlot || 'Evening', hours: resolvedHours,
      amount, status: 'confirmed', notes: notes || '',
    },
  });
});

app.get('/api/venue-bookings', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId is required.' });

  const bookings = db.prepare(`
    SELECT vb.*, v.name as venueName, v.image as venueImage, v.city, v.type as venueType
    FROM venue_bookings vb
    JOIN venues v ON vb.venueId = v.id
    WHERE vb.userId = ?
    ORDER BY vb.date DESC
  `).all(userId);

  res.json(bookings);
});

app.delete('/api/venue-bookings/:id', (req, res) => {
  const booking = db.prepare('SELECT * FROM venue_bookings WHERE id = ?').get(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });

  db.prepare('DELETE FROM venue_bookings WHERE id = ?').run(req.params.id);
  res.json({ message: 'Booking cancelled successfully.' });
});

app.get('/api/admin/venue-bookings', (req, res) => {
  const bookings = db.prepare(`
    SELECT vb.*, u.username, v.name as venueName, v.city
    FROM venue_bookings vb
    JOIN users u ON vb.userId = u.id
    JOIN venues v ON vb.venueId = v.id
    ORDER BY vb.date DESC
  `).all();
  res.json(bookings);
});

// ─── START ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`🎭 Rangmanch Backend on port ${PORT} (SQLite)`);
});
