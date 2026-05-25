const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'rangmanch.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── CREATE TABLES ────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    level INTEGER NOT NULL DEFAULT 1,
    bookingStreak INTEGER NOT NULL DEFAULT 0,
    points INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    badge TEXT NOT NULL,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    mood TEXT NOT NULL,
    basePrice INTEGER NOT NULL,
    popular INTEGER NOT NULL DEFAULT 0,
    date TEXT NOT NULL,
    language TEXT NOT NULL,
    venue TEXT NOT NULL,
    rating TEXT NOT NULL,
    poster TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    userId INTEGER NOT NULL,
    eventId INTEGER NOT NULL,
    amount INTEGER NOT NULL,
    date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(eventId) REFERENCES events(id)
  );

  CREATE TABLE IF NOT EXISTS booking_seats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bookingId TEXT NOT NULL,
    seat TEXT NOT NULL,
    FOREIGN KEY(bookingId) REFERENCES bookings(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS event_seats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    eventId INTEGER NOT NULL,
    seatId TEXT NOT NULL,
    row TEXT NOT NULL,
    col INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'available',
    heat REAL NOT NULL DEFAULT 0.5,
    UNIQUE(eventId, seatId),
    FOREIGN KEY(eventId) REFERENCES events(id)
  );

  CREATE TABLE IF NOT EXISTS venues (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL DEFAULT 'theater',
    capacity INTEGER NOT NULL DEFAULT 120,
    amenities TEXT NOT NULL DEFAULT '[]',
    image TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    seatRows INTEGER NOT NULL DEFAULT 10,
    seatCols INTEGER NOT NULL DEFAULT 12,
    bookable INTEGER NOT NULL DEFAULT 0,
    pricePerHour INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS venue_bookings (
    id TEXT PRIMARY KEY,
    userId INTEGER NOT NULL,
    venueId INTEGER NOT NULL,
    purpose TEXT NOT NULL DEFAULT 'Private Event',
    guestCount INTEGER NOT NULL DEFAULT 50,
    date TEXT NOT NULL,
    timeSlot TEXT NOT NULL DEFAULT 'Evening',
    hours INTEGER NOT NULL DEFAULT 4,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',
    notes TEXT NOT NULL DEFAULT '',
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(venueId) REFERENCES venues(id)
  );
`);

// ─── SEED HELPERS ─────────────────────────────────────────────────────────────

function seedIfEmpty() {
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  if (userCount > 0) return; // Already seeded

  console.log('🌱 Seeding database...');

  const TMDB = 'https://image.tmdb.org/t/p/w500';

  // ── Users ──
  const insertUser = db.prepare(`
    INSERT INTO users (username, email, password, role, level, bookingStreak, points)
    VALUES (@username, @email, @password, @role, @level, @bookingStreak, @points)
  `);
  const insertBadge = db.prepare(`INSERT INTO badges (userId, badge) VALUES (@userId, @badge)`);

  const usersData = [
    { username: 'RajTheaterFan',  email: 'user@rangmanch.in',  password: 'password',  role: 'user',  level: 12, bookingStreak: 4,  points: 4500,  badges: ['First Show', 'Bollywood Buff'] },
    { username: 'StageAdmin',     email: 'admin@rangmanch.in', password: 'admin123',  role: 'admin', level: 50, bookingStreak: 22, points: 99000, badges: ['Admin', 'Founder', 'Show Master'] },
    { username: 'PriyaCinema',    email: 'priya@rangmanch.in', password: 'password',  role: 'user',  level: 7,  bookingStreak: 2,  points: 1200,  badges: ['Newcomer'] },
    { username: 'ArjunStage',     email: 'arjun@rangmanch.in', password: 'password',  role: 'user',  level: 19, bookingStreak: 8,  points: 7800,  badges: ['VIP Patron', 'Drama Lover'] },
  ];

  const seedUsers = db.transaction(() => {
    for (const u of usersData) {
      const { lastInsertRowid } = insertUser.run(u);
      for (const badge of u.badges) {
        insertBadge.run({ userId: lastInsertRowid, badge });
      }
    }
  });
  seedUsers();

  // ── Events ──
  const insertEvent = db.prepare(`
    INSERT INTO events (title, category, mood, basePrice, popular, date, language, venue, rating, poster)
    VALUES (@title, @category, @mood, @basePrice, @popular, @date, @language, @venue, @rating, @poster)
  `);

  const eventsData = [
    // Bollywood
    { title: 'Pathaan',                      category: 'bollywood', mood: 'energetic', basePrice: 350, popular: 1, date: '2026-04-10T18:30:00Z', language: 'Hindi',      venue: 'PVR Juhu, Mumbai',              rating: '4.5', poster: `${TMDB}/pFwFMfkjMKrP2pNzgCnDVJn0Pp2.jpg` },
    { title: 'Jawan',                        category: 'bollywood', mood: 'energetic', basePrice: 400, popular: 1, date: '2026-04-12T21:00:00Z', language: 'Hindi',      venue: 'INOX Nariman Point, Mumbai',    rating: '4.7', poster: `${TMDB}/jFt1gS4BGHlK8xt76Y78yrLNx2L.jpg` },
    { title: 'Rocky Aur Rani Kii Prem Kahaani', category: 'bollywood', mood: 'relaxed',  basePrice: 300, popular: 1, date: '2026-04-15T15:00:00Z', language: 'Hindi',   venue: 'Cinepolis Andheri, Mumbai',     rating: '4.2', poster: `${TMDB}/aT1kYkOHf8e1vYFNxRXxJJAPzJq.jpg` },
    { title: 'Dunki',                        category: 'bollywood', mood: 'relaxed',  basePrice: 350, popular: 0, date: '2026-04-18T18:00:00Z', language: 'Hindi',      venue: 'PVR Phoenix, Delhi',            rating: '3.9', poster: `${TMDB}/tEcOHe3oUV6VkJQnEz1SbNdWuGo.jpg` },
    { title: 'Tiger 3',                      category: 'bollywood', mood: 'energetic', basePrice: 380, popular: 1, date: '2026-04-20T20:30:00Z', language: 'Hindi',      venue: 'IMAX Wadala, Mumbai',           rating: '3.8', poster: `${TMDB}/n11McXPHaPQTSlLmkdPEuiDBpjb.jpg` },
    { title: 'Animal',                       category: 'bollywood', mood: 'energetic', basePrice: 450, popular: 1, date: '2026-04-22T21:00:00Z', language: 'Hindi',      venue: 'PVR Select City, Delhi',        rating: '4.1', poster: `${TMDB}/hr9rsPaFMhOAoWWQ9HMONDaM7WS.jpg` },
    { title: 'Sam Bahadur',                  category: 'bollywood', mood: 'focused',  basePrice: 300, popular: 0, date: '2026-04-25T17:00:00Z', language: 'Hindi',      venue: 'Cinepolis Fun Republic, Mumbai',rating: '4.3', poster: `${TMDB}/5KfeyBpRwEBpHqQRbRfOk7RwbRj.jpg` },
    { title: '12th Fail',                    category: 'bollywood', mood: 'focused',  basePrice: 250, popular: 1, date: '2026-05-01T14:00:00Z', language: 'Hindi',      venue: 'PVR Lulu Mall, Kochi',          rating: '4.9', poster: `${TMDB}/aOoaHKRCRGXJN8XbZVs3nmm9fsj.jpg` },
    { title: 'Stree 2',                      category: 'bollywood', mood: 'energetic', basePrice: 350, popular: 1, date: '2026-05-05T19:00:00Z', language: 'Hindi',      venue: 'INOX Quest Mall, Kolkata',      rating: '4.4', poster: `${TMDB}/6rMghJGEJiWsNaUJNjJSJPsSvjD.jpg` },
    { title: 'Bhool Bhulaiyaa 3',            category: 'bollywood', mood: 'energetic', basePrice: 380, popular: 1, date: '2026-05-08T20:00:00Z', language: 'Hindi',      venue: 'PVR Ambience Mall, Gurgaon',   rating: '4.0', poster: `${TMDB}/bQV0e6rTzKMAW1tNmqP1DCOIrYD.jpg` },
    // South Indian
    { title: 'RRR',                          category: 'south',     mood: 'energetic', basePrice: 400, popular: 1, date: '2026-04-11T19:00:00Z', language: 'Telugu',     venue: 'Prasads IMAX, Hyderabad',       rating: '4.8', poster: `${TMDB}/nEufeZYpKOlqUWFSD4VDBvYyGE1.jpg` },
    { title: 'KGF Chapter 2',               category: 'south',     mood: 'energetic', basePrice: 500, popular: 1, date: '2026-04-14T20:00:00Z', language: 'Kannada',    venue: 'PVR Orion Mall, Bangalore',     rating: '4.6', poster: `${TMDB}/4SkLZxPD4oIGBGiR98kHqKPC0vy.jpg` },
    { title: 'Ponniyin Selvan 2',           category: 'south',     mood: 'focused',  basePrice: 350, popular: 1, date: '2026-04-17T18:30:00Z', language: 'Tamil',      venue: 'Sathyam Cinemas, Chennai',      rating: '4.5', poster: `${TMDB}/mBl8MrUXJLgtTFROCZ64BHaMf9H.jpg` },
    { title: 'Salaar: Ceasefire',           category: 'south',     mood: 'energetic', basePrice: 420, popular: 1, date: '2026-04-20T21:00:00Z', language: 'Telugu',     venue: 'AMB Cinemas, Hyderabad',        rating: '4.3', poster: `${TMDB}/lKrDjtkCIbiyLinB1ywNFBXONSH.jpg` },
    { title: 'Vikram',                      category: 'south',     mood: 'energetic', basePrice: 380, popular: 0, date: '2026-04-23T19:30:00Z', language: 'Tamil',      venue: 'INOX Chennai Citi Centre',      rating: '4.1', poster: `${TMDB}/b4VnVMPGcSByom3x4VdQwbOxbD9.jpg` },
    { title: 'Pushpa 2: The Rule',          category: 'south',     mood: 'energetic', basePrice: 500, popular: 1, date: '2026-05-10T20:00:00Z', language: 'Telugu',     venue: 'Sudarshan Theatre, Hyderabad',  rating: '4.7', poster: `${TMDB}/hGFMaxoRbPfGJMKRQlbmUlBk4v3.jpg` },
    { title: 'Leo',                         category: 'south',     mood: 'energetic', basePrice: 350, popular: 1, date: '2026-05-12T19:00:00Z', language: 'Tamil',      venue: 'Rohini Theatre, Chennai',       rating: '4.0', poster: `${TMDB}/yGQRVCBfOhN1MqbJgCMxKSjFVbT.jpg` },
    { title: 'Jailer',                      category: 'south',     mood: 'energetic', basePrice: 400, popular: 1, date: '2026-05-15T20:30:00Z', language: 'Tamil',      venue: 'Kamala Cinemas, Chennai',       rating: '4.4', poster: `${TMDB}/qxHx5kpSDVpnC8oLgUjNbrl2gB9.jpg` },
    { title: 'Devara',                      category: 'south',     mood: 'adventurous',basePrice: 380, popular: 0, date: '2026-05-18T18:00:00Z', language: 'Telugu',    venue: 'Asian Cinemas, Hyderabad',      rating: '3.8', poster: `${TMDB}/4MH0zBsNvl0knYhS9AWqWRbhGsN.jpg` },
    { title: 'Kalki 2898 AD',               category: 'south',     mood: 'adventurous',basePrice: 550, popular: 1, date: '2026-06-01T19:00:00Z', language: 'Telugu',    venue: 'Prasads IMAX, Hyderabad',       rating: '4.6', poster: `${TMDB}/oajVk0J4QByhFMGhJjlJfwh2EAz.jpg` },
    // Theater
    { title: 'Mughal-E-Azam: The Musical', category: 'theater',   mood: 'relaxed',  basePrice: 1500, popular: 1, date: '2026-04-12T19:00:00Z', language: 'Hindi/Urdu', venue: 'NCPA, Mumbai',                  rating: '4.9', poster: `${TMDB}/lKfNZUh9CRp1EHjxgNGtrbvm55.jpg` },
    { title: 'Tumhari Amrita',              category: 'theater',   mood: 'relaxed',  basePrice: 800,  popular: 0, date: '2026-04-14T18:00:00Z', language: 'Hindi',      venue: 'Prithvi Theatre, Mumbai',       rating: '4.7', poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Prithvi_Theatre%2C_Mumbai.jpg/640px-Prithvi_Theatre%2C_Mumbai.jpg' },
    { title: 'Aadhe Adhure',               category: 'theater',   mood: 'focused',  basePrice: 600,  popular: 0, date: '2026-04-16T19:30:00Z', language: 'Hindi',      venue: 'Kamani Auditorium, Delhi',      rating: '4.5', poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Kamani_Auditorium_Delhi.jpg/640px-Kamani_Auditorium_Delhi.jpg' },
    { title: 'Andha Yug',                  category: 'theater',   mood: 'focused',  basePrice: 700,  popular: 1, date: '2026-04-18T18:00:00Z', language: 'Hindi',      venue: 'Shri Ram Centre, Delhi',        rating: '4.8', poster: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=500&q=80' },
    { title: 'Court Martial',              category: 'theater',   mood: 'focused',  basePrice: 500,  popular: 0, date: '2026-04-20T19:00:00Z', language: 'Hindi',      venue: 'Tata Theatre NCPA, Mumbai',     rating: '4.6', poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/National_Centre_for_the_Performing_Arts_%28India%29.jpg/640px-National_Centre_for_the_Performing_Arts_%28India%29.jpg' },
    { title: 'Chanakya',                   category: 'theater',   mood: 'focused',  basePrice: 900,  popular: 1, date: '2026-04-25T18:30:00Z', language: 'Hindi',      venue: 'Siri Fort Auditorium, Delhi',   rating: '4.4', poster: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=500&q=80' },
    { title: 'Shakuntala',                 category: 'theater',   mood: 'relaxed',  basePrice: 750,  popular: 0, date: '2026-05-02T19:00:00Z', language: 'Sanskrit/Hindi',venue: 'Ravindra Natya Mandir, Mumbai',rating: '4.3', poster: 'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=500&q=80' },
    { title: 'Hamlet (Hindi Adaptation)', category: 'theater',   mood: 'focused',  basePrice: 650,  popular: 0, date: '2026-05-05T18:00:00Z', language: 'Hindi',      venue: 'Rangsharda, Mumbai',            rating: '4.2', poster: 'https://images.unsplash.com/photo-1516307365426-bea591f05011?w=500&q=80' },
    { title: 'Piya Behrupiya',             category: 'theater',   mood: 'relaxed',  basePrice: 550,  popular: 1, date: '2026-05-08T19:30:00Z', language: 'Hindi',      venue: 'Prithvi Theatre, Mumbai',       rating: '4.6', poster: 'https://images.unsplash.com/photo-1468164016595-6108e4a8c1a2?w=500&q=80' },
    { title: 'Jasma Odan',                category: 'theater',   mood: 'relaxed',  basePrice: 400,  popular: 0, date: '2026-05-10T18:00:00Z', language: 'Gujarati',   venue: 'Tagore Hall, Ahmedabad',        rating: '4.1', poster: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=500&q=80' },
    // Comedy
    { title: 'Zakir Khan Live',            category: 'comedy',    mood: 'energetic', basePrice: 1200, popular: 1, date: '2026-04-13T20:00:00Z', language: 'Hindi',      venue: 'JLN Indoor Stadium, Delhi',     rating: '4.8', poster: `${TMDB}/oq8rDKYgNsy7onNyUPMbINhDxaH.jpg` },
    { title: 'Vir Das: Landing',           category: 'comedy',    mood: 'energetic', basePrice: 1500, popular: 1, date: '2026-04-16T20:30:00Z', language: 'English/Hindi',venue: 'NSCI Dome, Mumbai',            rating: '4.7', poster: `${TMDB}/hMR4vGA5hAH4853u6VpNaxk0nac.jpg` },
    { title: 'Biswa Kalyan Rath Live',    category: 'comedy',    mood: 'relaxed',  basePrice: 800,  popular: 0, date: '2026-04-19T19:30:00Z', language: 'Hindi',      venue: 'Canvas Laugh Club, Mumbai',     rating: '4.3', poster: `${TMDB}/rNkuQAPpY2NkdsCaTeB6OkSLIK0.jpg` },
    { title: 'Abhishek Upmanyu: Reset',   category: 'comedy',    mood: 'energetic', basePrice: 1800, popular: 1, date: '2026-04-22T20:00:00Z', language: 'Hindi',      venue: 'Thyagaraj Stadium, Delhi',      rating: '4.9', poster: `${TMDB}/1dKyR9UtxE0KPuPJx9U9hETSi2B.jpg` },
    { title: 'Anubhav Singh Bassi Live',  category: 'comedy',    mood: 'energetic', basePrice: 2000, popular: 1, date: '2026-05-01T20:00:00Z', language: 'Hindi',      venue: 'DY Patil Stadium, Mumbai',      rating: '4.8', poster: `${TMDB}/mXCkGcysVC5hwBtO1n2GW0A7aKb.jpg` },
    // Concerts
    { title: 'Arijit Singh Live in Concert',        category: 'concert',   mood: 'relaxed',  basePrice: 2500, popular: 1, date: '2026-04-15T19:00:00Z', language: 'Hindi', venue: 'Jio Garden, Mumbai',        rating: '4.9', poster: `${TMDB}/2PebQIwbUQDOctnwQ0jSqTLQ5l9.jpg` },
    { title: 'AR Rahman - Infinite Love Tour',      category: 'concert',   mood: 'relaxed',  basePrice: 3000, popular: 1, date: '2026-04-20T18:30:00Z', language: 'Multi', venue: 'MMRDA Grounds, Mumbai',      rating: '4.8', poster: `${TMDB}/3po8IwdtONY72BuXr7ZhZZ0ugxQ.jpg` },
    { title: 'Sunidhi Chauhan Unplugged',           category: 'concert',   mood: 'energetic', basePrice: 1800, popular: 1, date: '2026-04-25T20:00:00Z', language: 'Hindi', venue: 'Kingdom of Dreams, Gurgaon', rating: '4.5', poster: `${TMDB}/fFo6dqP4gIEXqJbkBdwIr3uGiOY.jpg` },
    { title: 'Indian Ocean Live',                   category: 'concert',   mood: 'energetic', basePrice: 1200, popular: 0, date: '2026-05-03T19:30:00Z', language: 'Hindi', venue: 'The Habitat, Mumbai',        rating: '4.6', poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Indian_Ocean_%28band%29.jpg/640px-Indian_Ocean_%28band%29.jpg' },
    { title: 'Shankar Mahadevan Breathless Tour',   category: 'concert',   mood: 'relaxed',  basePrice: 2000, popular: 1, date: '2026-05-10T19:00:00Z', language: 'Hindi', venue: 'Shanmukhananda Hall, Mumbai', rating: '4.7', poster: `${TMDB}/dUzAQPFi8t1EOA3XVM5d0ftJCjN.jpg` },
    // Classical
    { title: 'Bharatanatyam Arangetram',   category: 'classical', mood: 'relaxed',  basePrice: 500,  popular: 0, date: '2026-04-18T17:00:00Z', language: 'Tamil',      venue: 'Music Academy, Chennai',        rating: '4.8', poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Bharata_Natyam_Performance_DS.jpg/467px-Bharata_Natyam_Performance_DS.jpg' },
    { title: 'Kathak Mahotsav',            category: 'classical', mood: 'relaxed',  basePrice: 600,  popular: 1, date: '2026-04-22T18:00:00Z', language: 'Hindi',      venue: 'Kamani Auditorium, Delhi',      rating: '4.9', poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Kathak_dance.jpg/457px-Kathak_dance.jpg' },
    { title: 'Odissi Evening',             category: 'classical', mood: 'relaxed',  basePrice: 450,  popular: 0, date: '2026-04-28T17:30:00Z', language: 'Odia',       venue: 'India Habitat Centre, Delhi',   rating: '4.7', poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Odissi_dance_performance_3.jpg/480px-Odissi_dance_performance_3.jpg' },
    { title: 'Kuchipudi Nritya Darshan',   category: 'classical', mood: 'relaxed',  basePrice: 400,  popular: 0, date: '2026-05-05T17:00:00Z', language: 'Telugu',     venue: 'Ravindra Bharathi, Hyderabad',  rating: '4.5', poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Kuchipudi_Performer_DS.jpg/424px-Kuchipudi_Performer_DS.jpg' },
    { title: 'Mohiniyattam - Kerala Arts Festival', category: 'classical', mood: 'relaxed', basePrice: 350, popular: 0, date: '2026-05-12T18:00:00Z', language: 'Malayalam', venue: 'Kerala Fine Arts Hall, Kochi', rating: '4.6', poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Mohiniyattam_By_Methil_Devika.jpg/424px-Mohiniyattam_By_Methil_Devika.jpg' },
    // Special
    { title: 'Sholay - 50th Anniversary 4K', category: 'special', mood: 'energetic', basePrice: 500, popular: 1, date: '2026-04-20T19:00:00Z', language: 'Hindi',  venue: 'Maratha Mandir, Mumbai',        rating: '5.0', poster: `${TMDB}/sqBsPfiGLzTIlMREfBORMRCWz3v.jpg` },
    { title: 'DDLJ - Director\'s Cut',      category: 'special', mood: 'relaxed',  basePrice: 450, popular: 1, date: '2026-04-25T18:00:00Z', language: 'Hindi',  venue: 'Maratha Mandir, Mumbai',        rating: '4.9', poster: `${TMDB}/2CAL2433ZeIihfX1Hb2139CX0pW.jpg` },
    { title: 'Lagaan - IMAX Re-release',   category: 'special', mood: 'energetic', basePrice: 600, popular: 1, date: '2026-05-01T17:00:00Z', language: 'Hindi',  venue: 'IMAX Wadala, Mumbai',           rating: '4.8', poster: `${TMDB}/mJfCAingKEGyzxrkh2fTlpBCAiS.jpg` },
    { title: 'Dil Chahta Hai - Open Air Cinema', category: 'special', mood: 'relaxed', basePrice: 700, popular: 1, date: '2026-05-08T19:30:00Z', language: 'Hindi', venue: 'Sunset Cinema Club, Goa',   rating: '4.7', poster: `${TMDB}/lnWxUgbJQMWNaYUqzQTzPyLMV1j.jpg` },
    { title: 'Gangs of Wasseypur Marathon', category: 'special', mood: 'focused',  basePrice: 550, popular: 0, date: '2026-05-15T14:00:00Z', language: 'Hindi',  venue: 'PVR Director\'s Cut, Delhi',    rating: '4.6', poster: `${TMDB}/oWiSbp77NoIfMpD7MERyRxroQw2.jpg` },
  ];

  const seedEvents = db.transaction(() => {
    for (const e of eventsData) insertEvent.run(e);
  });
  seedEvents();

  // ── Seed seats for every event ──
  const allEvents = db.prepare('SELECT id FROM events').all();
  const insertSeat = db.prepare(`
    INSERT INTO event_seats (eventId, seatId, row, col, status, heat)
    VALUES (@eventId, @seatId, @row, @col, @status, @heat)
  `);
  const rows = ['A','B','C','D','E','F','G','H','I','J'];
  const seedSeats = db.transaction(() => {
    for (const ev of allEvents) {
      for (const row of rows) {
        for (let col = 1; col <= 12; col++) {
          insertSeat.run({
            eventId: ev.id,
            seatId: `${row}${col}`,
            row,
            col,
            status: Math.random() > 0.72 ? 'booked' : 'available',
            heat: Math.random(),
          });
        }
      }
    }
  });
  seedSeats();

  // ── Seed bookings ──
  const insertBooking = db.prepare(`
    INSERT INTO bookings (id, userId, eventId, amount, date, status)
    VALUES (@id, @userId, @eventId, @amount, @date, @status)
  `);
  const insertBookingSeat = db.prepare(`INSERT INTO booking_seats (bookingId, seat) VALUES (@bookingId, @seat)`);

  const user1 = db.prepare('SELECT id FROM users WHERE username = ?').get('RajTheaterFan');
  const user2 = db.prepare('SELECT id FROM users WHERE username = ?').get('PriyaCinema');
  const user3 = db.prepare('SELECT id FROM users WHERE username = ?').get('ArjunStage');
  const ev1   = db.prepare('SELECT id FROM events WHERE title = ?').get('Pathaan');
  const ev21  = db.prepare('SELECT id FROM events WHERE title = ?').get('Mughal-E-Azam: The Musical');
  const ev36  = db.prepare('SELECT id FROM events WHERE title = ?').get('Arijit Singh Live in Concert');
  const ev31  = db.prepare('SELECT id FROM events WHERE title = ?').get('Zakir Khan Live');
  const ev11  = db.prepare('SELECT id FROM events WHERE title = ?').get('RRR');

  const bookingsData = [
    { id: 'SP-10421', userId: user1.id, eventId: ev1.id,  amount: 700,  date: '2026-03-20', status: 'confirmed', seats: ['A1','A2'] },
    { id: 'SP-10422', userId: user2.id, eventId: ev21.id, amount: 1500, date: '2026-03-22', status: 'confirmed', seats: ['C5'] },
    { id: 'SP-10423', userId: user3.id, eventId: ev36.id, amount: 7500, date: '2026-03-25', status: 'pending',   seats: ['B3','B4','B5'] },
    { id: 'SP-10424', userId: user1.id, eventId: ev31.id, amount: 1200, date: '2026-03-26', status: 'confirmed', seats: ['D8'] },
    { id: 'SP-10425', userId: user3.id, eventId: ev11.id, amount: 800,  date: '2026-03-27', status: 'confirmed', seats: ['F2','F3'] },
  ];

  const seedBookings = db.transaction(() => {
    for (const b of bookingsData) {
      insertBooking.run(b);
      for (const seat of b.seats) {
        insertBookingSeat.run({ bookingId: b.id, seat });
        // Mark those seats as booked in event_seats
        db.prepare(`UPDATE event_seats SET status='booked' WHERE eventId=@eventId AND seatId=@seatId`)
          .run({ eventId: b.eventId, seatId: seat });
      }
    }
  });
  seedBookings();

  // ── Seed venues ──
  const insertVenue = db.prepare(`
    INSERT INTO venues (name, address, city, state, type, capacity, amenities, image, phone, email, description, seatRows, seatCols, bookable, pricePerHour)
    VALUES (@name, @address, @city, @state, @type, @capacity, @amenities, @image, @phone, @email, @description, @seatRows, @seatCols, @bookable, @pricePerHour)
  `);

  const venuesData = [
    { name: 'PVR Juhu', address: 'Juhu Tara Road, Juhu', city: 'Mumbai', state: 'Maharashtra', type: 'cinema', capacity: 280, amenities: '["Parking","Food Court","Dolby Atmos","Wheelchair Access","WiFi"]', image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&q=80', phone: '+91 22 2660 1234', email: 'juhu@pvr.in', description: 'Premium multiplex in the heart of Juhu with state-of-the-art projection and Dolby Atmos sound.', seatRows: 10, seatCols: 12, bookable: 0, pricePerHour: 0 },
    { name: 'INOX Nariman Point', address: 'Nariman Point, Marine Drive', city: 'Mumbai', state: 'Maharashtra', type: 'cinema', capacity: 320, amenities: '["IMAX","Parking","Lounge","Food Court","AC"]', image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&q=80', phone: '+91 22 2283 5678', email: 'nariman@inox.in', description: 'Iconic cinema at Nariman Point offering IMAX and luxury lounge experiences.', seatRows: 12, seatCols: 14, bookable: 0, pricePerHour: 0 },
    { name: 'NCPA Mumbai', address: 'Nariman Point, NCPA Marg', city: 'Mumbai', state: 'Maharashtra', type: 'auditorium', capacity: 1100, amenities: '["Parking","Restaurant","Art Gallery","Green Room","AC","Wheelchair Access"]', image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&q=80', phone: '+91 22 6622 3737', email: 'info@ncpamumbai.com', description: 'India\'s premier performing arts center hosting world-class theater, music and dance performances.', seatRows: 20, seatCols: 30, bookable: 0, pricePerHour: 0 },
    { name: 'Prithvi Theatre', address: 'Janki Kutir, Juhu Church Road', city: 'Mumbai', state: 'Maharashtra', type: 'theater', capacity: 207, amenities: '["Café","Bookshop","AC","Intimate Setting"]', image: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=600&q=80', phone: '+91 22 2614 9546', email: 'info@prithvitheatre.org', description: 'Legendary intimate theater founded by the Kapoor family, known for Hindi and Marathi plays.', seatRows: 10, seatCols: 12, bookable: 0, pricePerHour: 0 },
    { name: 'Prasads IMAX', address: 'NTR Marg, Necklace Road', city: 'Hyderabad', state: 'Telangana', type: 'cinema', capacity: 625, amenities: '["IMAX","Parking","Gaming Zone","Food Court","VIP Lounge","WiFi"]', image: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600&q=80', phone: '+91 40 2320 1234', email: 'info@prasadsimax.com', description: 'One of India\'s largest IMAX screens with a world-class multiplex and entertainment complex.', seatRows: 15, seatCols: 20, bookable: 0, pricePerHour: 0 },
    { name: 'Sathyam Cinemas', address: 'Thycaud, Royapettah', city: 'Chennai', state: 'Tamil Nadu', type: 'cinema', capacity: 400, amenities: '["Dolby Atmos","Parking","Food Court","AC","Recliner Seats"]', image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&q=80', phone: '+91 44 4224 4224', email: 'info@sathyamcinemas.com', description: 'Chennai\'s most iconic and premium cinema experience with cutting-edge technology.', seatRows: 12, seatCols: 16, bookable: 0, pricePerHour: 0 },
    { name: 'Kamani Auditorium', address: 'Copernicus Marg', city: 'Delhi', state: 'Delhi', type: 'auditorium', capacity: 650, amenities: '["Parking","Green Room","AC","Stage Lighting","Wheelchair Access"]', image: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=600&q=80', phone: '+91 11 4350 3351', email: 'info@kamaniauditorium.org', description: 'Premier auditorium in the heart of Delhi, hosting theater, dance, and cultural events since 1972.', seatRows: 14, seatCols: 22, bookable: 0, pricePerHour: 0 },
    { name: 'IMAX Wadala', address: 'Wadala East, Adlabs', city: 'Mumbai', state: 'Maharashtra', type: 'cinema', capacity: 550, amenities: '["IMAX 3D","Parking","Food Court","VIP Lounge","Dolby Atmos"]', image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&q=80', phone: '+91 22 3989 8989', email: 'wadala@imax.in', description: 'Mumbai\'s landmark IMAX theater with the largest screen in the city and immersive 3D experience.', seatRows: 12, seatCols: 18, bookable: 0, pricePerHour: 0 },
    { name: 'Kingdom of Dreams', address: 'Auditorium Complex, Sector 29', city: 'Gurgaon', state: 'Haryana', type: 'theater', capacity: 850, amenities: '["Parking","Restaurants","Culture Gully","VIP Box","AC","WiFi"]', image: 'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=600&q=80', phone: '+91 124 452 8000', email: 'info@kingdomofdreams.in', description: 'India\'s first live entertainment destination combining Bollywood-style theatrical shows with culture.', seatRows: 16, seatCols: 24, bookable: 0, pricePerHour: 0 },
    { name: 'Music Academy Chennai', address: 'TTK Road, Alwarpet', city: 'Chennai', state: 'Tamil Nadu', type: 'auditorium', capacity: 1200, amenities: '["Parking","Canteen","Green Room","AC","Heritage Building"]', image: 'https://images.unsplash.com/photo-1468164016595-6108e4a8c1a2?w=600&q=80', phone: '+91 44 2811 2231', email: 'office@musicacademymadras.in', description: 'Historic institution and premier venue for Carnatic music and Bharatanatyam dance, hosting the famous December Season festival.', seatRows: 18, seatCols: 28, bookable: 0, pricePerHour: 0 },
    // ── Party & Event Venues (bookable) ──
    { name: 'The Grand Banquet Hall', address: 'Bandra Kurla Complex, BKC Road', city: 'Mumbai', state: 'Maharashtra', type: 'banquet', capacity: 500, amenities: '["Valet Parking","Catering","Stage","DJ Setup","AC","WiFi","Floral Decor","Bar"]', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&q=80', phone: '+91 22 6198 4400', email: 'events@grandbkc.in', description: 'Mumbai\'s most prestigious banquet hall in BKC, perfect for weddings, gala dinners, and corporate events. Features a stunning chandelier ceiling and modular floor plan.', seatRows: 20, seatCols: 25, bookable: 1, pricePerHour: 8000 },
    { name: 'Skyline Rooftop Events', address: 'Connaught Place, Block A', city: 'Delhi', state: 'Delhi', type: 'rooftop', capacity: 200, amenities: '["Panoramic View","Open Bar","DJ Setup","Fairy Lights","Lounge Seating","WiFi","Valet Parking"]', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80', phone: '+91 11 4500 7777', email: 'book@skylinedelhi.in', description: 'An iconic open-air rooftop venue overlooking Connaught Place. Ideal for birthday parties, cocktail evenings, and product launches under the stars.', seatRows: 10, seatCols: 20, bookable: 1, pricePerHour: 5500 },
    { name: 'Serene Party Lawns', address: 'Jubilee Hills, Road No. 36', city: 'Hyderabad', state: 'Telangana', type: 'party_lawn', capacity: 800, amenities: '["Lush Lawns","In-house Catering","Stage","Lighting","Parking","Generator Backup","Bridal Room","Photo Booth"]', image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&q=80', phone: '+91 40 6677 8899', email: 'info@serenehyderabad.in', description: 'Spread across 2 acres in the heart of Jubilee Hills, Serene Party Lawns is the perfect canvas for grand weddings, themed birthdays, and anniversary celebrations.', seatRows: 30, seatCols: 30, bookable: 1, pricePerHour: 12000 },
    { name: 'Prestige Conference & Events', address: 'MG Road, Brigade Gateway', city: 'Bangalore', state: 'Karnataka', type: 'conference', capacity: 300, amenities: '["AV Equipment","High-Speed WiFi","Video Conferencing","Catering","Valet Parking","Breakout Rooms","AC","Stage"]', image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&q=80', phone: '+91 80 6764 5000', email: 'events@prestigebangalore.in', description: 'A world-class conference and event center at Brigade Gateway offering state-of-the-art AV facilities, ideal for corporate events, seminars, and private celebrations.', seatRows: 15, seatCols: 20, bookable: 1, pricePerHour: 7000 },

    // ── More Party & Event Venues ──
    { name: 'Azure Pool Villa', address: 'Koregaon Park, Lane 5', city: 'Pune', state: 'Maharashtra', type: 'rooftop', capacity: 150, amenities: '["Private Pool","DJ Setup","Poolside Bar","Cabanas","BBQ Grill","WiFi","Valet Parking","Changing Rooms"]', image: 'https://images.unsplash.com/photo-1540541338537-1220059af4dc?w=600&q=80', phone: '+91 20 6611 2233', email: 'bookings@azurepune.in', description: 'A stunning private pool villa in the heart of Koregaon Park. Perfect for pool parties, sip-and-dip celebrations, and exclusive birthday bashes with a private DJ and full bar setup.', seatRows: 8, seatCols: 20, bookable: 1, pricePerHour: 6500 },

    { name: 'Goa Beach Shack & Events', address: 'Vagator Beach Road', city: 'Goa', state: 'Goa', type: 'party_lawn', capacity: 400, amenities: '["Beachfront","Open Bar","Live Music Stage","Bonfires","Catering","Sunset Views","Photo Booth","Parking"]', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80', phone: '+91 832 227 6600', email: 'hello@goabeachevents.in', description: 'Host your event right on the sands of North Goa\'s iconic Vagator Beach. Featuring a live music stage, bonfires, and legendary Goa sunsets. The ultimate beach party experience.', seatRows: 15, seatCols: 25, bookable: 1, pricePerHour: 9500 },

    { name: 'Green Acres Farmhouse', address: 'Chattarpur, Mehrauli', city: 'Delhi', state: 'Delhi', type: 'party_lawn', capacity: 1000, amenities: '["Sprawling Lawns","Swimming Pool","Bonfire Pit","In-house Catering","Generator Backup","Bridal Suite","Décor Support","Ample Parking"]', image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80', phone: '+91 11 2680 4545', email: 'book@greenacresdelhi.in', description: 'Delhi\'s most sought-after farmhouse venue in the green belt of Chattarpur. Spanning 3 acres with lush lawns, a heated pool, and full décor services. Ideal for grand weddings and milestone parties.', seatRows: 40, seatCols: 25, bookable: 1, pricePerHour: 15000 },

    { name: 'Terrace 26 Cafe & Events', address: 'Indiranagar, 12th Main', city: 'Bangalore', state: 'Karnataka', type: 'rooftop', capacity: 120, amenities: '["City View","Curated Menu","DJ Nights","Fairy Lights","Cozy Seating","Bar","AC & Open Air","WiFi"]', image: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?w=600&q=80', phone: '+91 80 4112 8899', email: 'events@terrace26.in', description: 'A chic rooftop cafe in Indiranagar with panoramic city views. Hosts private dinners, birthday brunches, and small corporate gatherings with a curated cocktail menu and ambient lighting.', seatRows: 6, seatCols: 20, bookable: 1, pricePerHour: 4200 },

    { name: 'Falaknuma Palace Lawns', address: 'Engine Bowli, Falaknuma', city: 'Hyderabad', state: 'Telangana', type: 'banquet', capacity: 600, amenities: '["Heritage Décor","Royal Catering","Elephant Welcome","Horse Carriage","Floral Arch","Parking","Bridal Suite","Photography Zone"]', image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80', phone: '+91 40 6629 8585', email: 'palace.events@falaknuma.in', description: 'Experience the grandeur of a royal celebration at the Falaknuma Palace lawns. With heritage décor, elephant welcomes, and Nizami cuisine, this venue transforms any event into a regal affair.', seatRows: 24, seatCols: 25, bookable: 1, pricePerHour: 20000 },

    { name: 'The Container Bar & Party Deck', address: 'Lower Parel Industrial Area', city: 'Mumbai', state: 'Maharashtra', type: 'rooftop', capacity: 180, amenities: '["Industrial Chic Décor","Full Bar","DJ Booth","Neon Lights","Graffiti Wall","Private Deck","WiFi","Photobooth"]', image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=600&q=80', phone: '+91 22 6195 3399', email: 'party@containerbar.in', description: 'Mumbai\'s coolest industrial-chic event space built from repurposed shipping containers in Lower Parel. Features neon lights, street art walls, and a rooftop DJ deck. Great for themed parties and launches.', seatRows: 8, seatCols: 22, bookable: 1, pricePerHour: 7500 },

    { name: 'The Artisan Studio Loft', address: 'Hauz Khas Village', city: 'Delhi', state: 'Delhi', type: 'conference', capacity: 80, amenities: '["Art Gallery Walls","Projector","Lounge Seating","Kitchenette","Natural Light","WiFi","Music System","Whiteboard"]', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80', phone: '+91 11 4155 7722', email: 'studio@artisanloft.in', description: 'A beautiful open-plan studio loft in Hauz Khas Village surrounded by art galleries and cafes. Perfect for intimate birthday soirees, creative workshops, product photoshoots, and intimate corporate off-sites.', seatRows: 5, seatCols: 16, bookable: 1, pricePerHour: 3500 },

    { name: 'Marina Garden Pavilion', address: 'ECR, East Coast Road', city: 'Chennai', state: 'Tamil Nadu', type: 'party_lawn', capacity: 500, amenities: '["Sea-facing Gardens","Stage","Catering","Tented Seating","Floral Décor","Generator","Parking","Changing Room"]', image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&q=80', phone: '+91 44 2449 5500', email: 'info@marinapavilion.in', description: 'A beautiful sea-facing garden pavilion on Chennai\'s East Coast Road. With lush tropical gardens, tented seating for 500, and a dedicated stage, it\'s the perfect choice for seafront celebrations and receptions.', seatRows: 20, seatCols: 25, bookable: 1, pricePerHour: 10000 },

    { name: 'Penthouse Sky Lounge', address: 'Banjara Hills, Road No. 12', city: 'Hyderabad', state: 'Telangana', type: 'rooftop', capacity: 100, amenities: '["360° City View","Private Bar","Live Band Stage","Heated Jacuzzi","Lounge Sofas","Gourmet Catering","WiFi","Valet"]', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80', phone: '+91 40 6601 9900', email: 'skylounge@peninsulahtl.in', description: 'Hyderabad\'s most exclusive penthouse event space atop peninsulahtl, offering 360° views of Banjara Hills. Features a heated jacuzzi, live band stage, and gourmet catering for ultra-premium private events.', seatRows: 5, seatCols: 20, bookable: 1, pricePerHour: 14000 },

    { name: 'Nandi Hills Eco Resort', address: 'Nandi Hills Road, Chikkaballapur', city: 'Bangalore', state: 'Karnataka', type: 'party_lawn', capacity: 300, amenities: '["Misty Hill Views","Open-air Stage","Bonfire Pit","Eco Décor","Organic Catering","Cottages","Trekking","Stargazing Area"]', image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80', phone: '+91 80 4411 6622', email: 'events@nandihillsresort.in', description: 'A magical eco resort at the foothills of Nandi Hills. Host your event surrounded by nature with misty morning views, organic catering, bonfire evenings, and stargazing. Ideal for team retreats and intimate weddings.', seatRows: 12, seatCols: 25, bookable: 1, pricePerHour: 11000 },
  ];

  const seedVenues = db.transaction(() => {
    for (const v of venuesData) insertVenue.run(v);
  });
  seedVenues();

  console.log('✅ Database seeded successfully.');
}

seedIfEmpty();

module.exports = db;
