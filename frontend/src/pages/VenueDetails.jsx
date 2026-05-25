import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Users, Phone, Mail, Clock, Star, Building2, Wifi, Car, UtensilsCrossed, Armchair, CheckCircle, BarChart3, CalendarCheck, PartyPopper } from 'lucide-react';

const amenityIconMap = {
  'Parking': <Car size={18} />,
  'WiFi': <Wifi size={18} />,
  'Food Court': <UtensilsCrossed size={18} />,
  'Recliner Seats': <Armchair size={18} />,
  'AC': <CheckCircle size={18} />,
  'Wheelchair Access': <CheckCircle size={18} />,
  'IMAX': <Star size={18} />,
  'IMAX 3D': <Star size={18} />,
  'Dolby Atmos': <Star size={18} />,
  'Lounge': <Armchair size={18} />,
  'VIP Lounge': <Armchair size={18} />,
  'VIP Box': <Armchair size={18} />,
  'Restaurant': <UtensilsCrossed size={18} />,
  'Restaurants': <UtensilsCrossed size={18} />,
  'Canteen': <UtensilsCrossed size={18} />,
  'Café': <UtensilsCrossed size={18} />,
};

const typeLabels = {
  cinema:      'Cinema',
  theater:     'Theater',
  auditorium:  'Auditorium',
  stadium:     'Stadium',
  'open-air':  'Open Air',
  banquet:     'Banquet Hall',
  rooftop:     'Rooftop',
  party_lawn:  'Party Lawn',
  conference:  'Conference Center',
};

export default function VenueDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [venue, setVenue] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/api/venues/${id}`)
      .then(r => r.json())
      .then(setVenue)
      .catch(err => console.error('Failed to fetch venue', err));

    fetch(`http://localhost:5000/api/venues/${id}/stats`)
      .then(r => r.json())
      .then(setStats)
      .catch(() => {});
  }, [id]);

  if (!venue) return (
    <div className="container" style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
      <div style={{ fontSize: '1.5rem', fontFamily: "'Playfair Display', serif" }}>Loading venue...</div>
    </div>
  );

  return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

      {/* Venue Header */}
      <div className="velvet-panel" style={{ padding: '0', overflow: 'hidden', position: 'relative' }}>
        {/* Background image */}
        <div style={{ position: 'relative', height: '240px', overflow: 'hidden' }}>
          <img
            src={venue.image}
            alt={venue.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80'; }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(14,6,8,0.3) 0%, rgba(14,6,8,0.95) 100%)' }}></div>

          <div style={{ position: 'absolute', bottom: '30px', left: '40px', right: '40px', zIndex: 1 }}>
            <button onClick={() => navigate(-1)} style={{
              background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer',
              marginBottom: '14px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px',
              fontFamily: "'Inter', sans-serif"
            }}>
              <ArrowLeft size={18} /> Back to Venues
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <span style={{
                background: 'linear-gradient(135deg, var(--accent-saffron), var(--accent-gold))',
                color: '#0e0608', padding: '4px 14px', borderRadius: '5px', fontSize: '0.75rem',
                fontWeight: '800', letterSpacing: '0.5px', textTransform: 'uppercase'
              }}>
                {typeLabels[venue.type] || venue.type}
              </span>
              <span style={{ color: 'var(--accent-gold)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Users size={14} /> Capacity: {venue.capacity}
              </span>
              {venue.bookable === 1 && (
                <span style={{
                  background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.5)',
                  color: '#10b981', padding: '4px 12px', borderRadius: '5px', fontSize: '0.72rem',
                  fontWeight: '700', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '5px'
                }}>
                  <PartyPopper size={12} /> Private Hire Available
                </span>
              )}
            </div>

            <h1 style={{ fontSize: '2.5rem', margin: '0 0 8px', fontFamily: "'Playfair Display', serif", color: 'white' }}>
              {venue.name}
            </h1>
            <div style={{ display: 'flex', gap: '18px', color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><MapPin size={14} /> {venue.address}, {venue.city}, {venue.state}</span>
              {venue.phone && <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Phone size={14} /> {venue.phone}</span>}
              {venue.email && <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Mail size={14} /> {venue.email}</span>}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px' }}>

        {/* Description & Amenities */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* About */}
          <div className="velvet-panel" style={{ padding: '28px' }}>
            <h3 style={{ margin: '0 0 14px', fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Building2 size={20} color="var(--accent-gold)" /> About this Venue
            </h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem', margin: 0 }}>
              {venue.description}
            </p>

            {/* Book this Venue CTA (bookable venues) */}
            {venue.bookable === 1 && (
              <div style={{
                marginTop: '22px', padding: '20px', borderRadius: '12px',
                background: 'linear-gradient(135deg, rgba(212,175,55,0.06), rgba(139,26,26,0.06))',
                border: '1px solid rgba(212,175,55,0.2)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <CalendarCheck size={18} color="var(--accent-gold)" />
                  <span style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--accent-gold)' }}>Host Your Private Event Here</span>
                </div>
                <p style={{ margin: '0 0 14px', fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  Available for parties, weddings, corporate events & more.
                  Starting at <strong style={{ color: 'var(--accent-saffron)' }}>₹{(venue.pricePerHour || 0).toLocaleString('en-IN')}/hr</strong>
                </p>
                <Link to={`/venue/${venue.id}/book`}>
                  <button className="btn-primary" style={{ padding: '11px 28px', display: 'inline-flex', alignItems: 'center', gap: '8px', width: '100%', justifyContent: 'center' }}>
                    <PartyPopper size={16} /> Book this Venue
                  </button>
                </Link>
              </div>
            )}
          </div>

          {/* Amenities */}
          <div className="velvet-panel" style={{ padding: '28px' }}>
            <h3 style={{ margin: '0 0 18px', fontFamily: "'Playfair Display', serif", fontSize: '1.2rem' }}>
              Amenities & Facilities
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
              {venue.amenities.map((amenity, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '12px 14px', borderRadius: '10px',
                  background: 'rgba(212,175,55,0.04)', border: '1px solid var(--border-glass)',
                  transition: 'all 0.3s', cursor: 'default'
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-gold)'; e.currentTarget.style.background = 'rgba(212,175,55,0.08)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-glass)'; e.currentTarget.style.background = 'rgba(212,175,55,0.04)'; }}
                >
                  <div style={{ color: 'var(--accent-gold)' }}>
                    {amenityIconMap[amenity] || <CheckCircle size={18} />}
                  </div>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stats & Layout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Venue Stats */}
          {stats && (
            <div className="velvet-panel" style={{ padding: '28px' }}>
              <h3 style={{ margin: '0 0 18px', fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <BarChart3 size={20} color="var(--accent-gold)" /> Venue Analytics
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                {[
                  { label: 'Total Events', value: stats.totalEvents, color: 'var(--accent-gold)' },
                  { label: 'Bookings', value: stats.totalBookings, color: 'var(--accent-saffron)' },
                  { label: 'Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, color: 'var(--accent-crimson)' },
                  { label: 'Occupancy', value: `${stats.occupancyRate}%`, color: 'var(--accent-gold-light)' },
                ].map((stat, i) => (
                  <div key={i} style={{
                    padding: '16px', borderRadius: '10px',
                    background: 'rgba(212,175,55,0.03)', border: '1px solid var(--border-glass)',
                    textAlign: 'center', transition: 'transform 0.3s'
                  }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div style={{ fontSize: '1.6rem', fontWeight: '800', color: stat.color, fontFamily: "'Playfair Display', serif" }}>{stat.value}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Occupancy bar */}
              <div style={{ marginTop: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '6px' }}>
                  <span>Occupancy Rate</span>
                  <span style={{ color: 'var(--accent-gold)' }}>{stats.occupancyRate}%</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${stats.occupancyRate}%`, height: '100%',
                    background: 'linear-gradient(90deg, var(--accent-burgundy), var(--accent-gold))',
                    borderRadius: '4px', transition: 'width 1s ease'
                  }}></div>
                </div>
              </div>
            </div>
          )}

          {/* Seating Layout Preview */}
          <div className="velvet-panel" style={{ padding: '28px' }}>
            <h3 style={{ margin: '0 0 18px', fontFamily: "'Playfair Display', serif", fontSize: '1.2rem' }}>
              Seating Layout
            </h3>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{
                width: '60%', margin: '0 auto', height: '30px',
                background: 'linear-gradient(180deg, rgba(212,175,55,0.2), rgba(139,26,26,0.1))',
                borderRadius: '60% 60% 0 0 / 100% 100% 0 0',
                border: '1px solid var(--border-glass)', borderBottom: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--accent-gold)', fontSize: '0.65rem', fontWeight: '600',
                letterSpacing: '3px', textTransform: 'uppercase'
              }}>
                STAGE
              </div>
              <div style={{
                width: '70%', margin: '0 auto', height: '2px',
                background: 'linear-gradient(90deg, transparent, var(--accent-gold), transparent)'
              }}></div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              {Array.from({ length: Math.min(venue.seatRows, 10) }, (_, r) => (
                <div key={r} style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                  <span style={{ width: '18px', color: 'var(--accent-gold)', fontSize: '0.65rem', fontWeight: '600', textAlign: 'center' }}>
                    {String.fromCharCode(65 + r)}
                  </span>
                  {Array.from({ length: Math.min(venue.seatCols, 14) }, (_, c) => (
                    <div key={c} style={{
                      width: '16px', height: '16px', borderRadius: '3px 3px 5px 5px',
                      background: 'rgba(212,175,55,0.15)', border: '1px solid var(--border-glass)',
                    }}></div>
                  ))}
                </div>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>
              {venue.seatRows} rows × {venue.seatCols} columns · {venue.capacity} seats
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Events at this Venue */}
      {venue.events && venue.events.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '22px' }}>
            <Star size={18} color="var(--accent-gold)" />
            <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Upcoming Events at {venue.name}</h2>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-glass)' }}></div>
            <span style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>{venue.events.length} shows</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '22px', paddingBottom: '50px' }}>
            {venue.events.map(event => (
              <Link to={`/event/${event.id}`} key={event.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="show-card" style={{ height: '340px', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '190px', position: 'relative', overflow: 'hidden', background: '#1a0e12' }}>
                    <img
                      src={event.poster}
                      alt={event.title}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.4s ease' }}
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'; }}
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.6) 100%)' }}></div>
                    {event.popular && (
                      <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'linear-gradient(135deg, var(--accent-saffron), var(--accent-gold))', color: '#0e0608', padding: '2px 8px', borderRadius: '4px', fontSize: '0.68rem', fontWeight: '800', textTransform: 'uppercase' }}>
                        Hot
                      </div>
                    )}
                    <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'rgba(0,0,0,0.65)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--accent-gold)' }}>
                      {event.rating} / 5
                    </div>
                    <div style={{ position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(0,0,0,0.65)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.68rem', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      {event.language}
                    </div>
                  </div>
                  <div style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 6px', fontSize: '0.95rem', lineHeight: 1.3, fontFamily: "'Playfair Display', serif", overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {event.title}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', color: 'var(--text-tertiary)', fontSize: '0.76rem', marginBottom: 'auto' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Clock size={11} /> {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <div className="gold-divider" style={{ margin: '8px 0' }}></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--accent-gold)' }}>
                        ₹{event.basePrice}
                      </span>
                      <span className="btn-primary" style={{ padding: '5px 14px', fontSize: '0.72rem' }}>
                        Book Now
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
