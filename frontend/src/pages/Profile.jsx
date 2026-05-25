import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Award, Zap, Flame, Star, Ticket, Building2, MapPin, Calendar, Clock, Users, PartyPopper } from 'lucide-react';
import TicketQRCode from '../components/TicketQRCode';

const TYPE_LABELS = {
  banquet: 'Banquet Hall', rooftop: 'Rooftop', party_lawn: 'Party Lawn',
  conference: 'Conference Center', cinema: 'Cinema', theater: 'Theater', auditorium: 'Auditorium',
};
const TYPE_ICONS = {
  banquet: '🏛️', rooftop: '🌆', party_lawn: '🌿', conference: '💼',
  cinema: '🎬', theater: '🎭', auditorium: '🎵',
};

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile]             = useState(null);
  const [activeTab, setActiveTab]         = useState('badges');
  const [eventBookings, setEventBookings] = useState([]);
  const [venueBookings, setVenueBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  useEffect(() => { if (user) fetchProfile(); }, [user]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/profile?userId=${user.id}`);
      setProfile(await res.json());
    } catch (error) { console.error('Failed to fetch profile', error); }
  };

  useEffect(() => {
    if (!user || (activeTab !== 'event-bookings' && activeTab !== 'venue-bookings')) return;
    setLoadingBookings(true);
    if (activeTab === 'event-bookings') {
      fetch(`http://localhost:5000/api/bookings?userId=${user.id}`)
        .then(r => r.json()).then(data => { setEventBookings(data); setLoadingBookings(false); })
        .catch(() => setLoadingBookings(false));
    } else {
      fetch(`http://localhost:5000/api/venue-bookings?userId=${user.id}`)
        .then(r => r.json()).then(data => { setVenueBookings(data); setLoadingBookings(false); })
        .catch(() => setLoadingBookings(false));
    }
  }, [activeTab, user]);

  if (!profile) return (
    <div className="container" style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
      <div style={{ fontSize: '1.5rem', fontFamily: "'Playfair Display', serif" }}>Loading your playbill...</div>
    </div>
  );

  const xpProgress = Math.min(((profile.points % 1000) / 1000) * 100, 100);

  const TABS = [
    { id: 'badges',         label: 'Badges',          icon: <Award size={15} /> },
    { id: 'event-bookings', label: 'Show Bookings',   icon: <Ticket size={15} /> },
    { id: 'venue-bookings', label: 'Venue Bookings',  icon: <Building2 size={15} /> },
  ];

  return (
    <div className="container">
      {/* Role banner */}
      {profile.role === 'admin' && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(160,48,63,0.1)', border: '1px solid rgba(160,48,63,0.3)',
          borderRadius: '6px', padding: '6px 16px', marginBottom: '20px',
          color: 'var(--accent-crimson)', fontSize: '0.85rem', fontWeight: '600'
        }}>
          <Star size={14} /> Stage Manager
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) 2fr', gap: '28px' }}>

        {/* Left - Profile Card */}
        <div className="velvet-panel" style={{ padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-30px', left: '50%', transform: 'translateX(-50%)', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(212,175,55,0.08), transparent 60%)', pointerEvents: 'none' }} />

          <div style={{ position: 'relative' }}>
            <div style={{
              width: '130px', height: '130px', borderRadius: '50%',
              background: profile.role === 'admin'
                ? 'linear-gradient(135deg, var(--accent-crimson), var(--accent-burgundy))'
                : 'linear-gradient(135deg, var(--accent-gold), var(--accent-burgundy))',
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              border: '3px solid var(--accent-gold)',
              boxShadow: '0 0 25px rgba(212,175,55,0.2)',
              fontSize: '2.5rem', fontFamily: "'Playfair Display', serif", color: 'var(--accent-gold)', fontWeight: '800'
            }}>
              {profile.username?.charAt(0).toUpperCase()}
            </div>
            <div style={{
              position: 'absolute', bottom: '-8px', right: '-8px',
              background: 'var(--bg-primary)', border: '2px solid var(--accent-gold)',
              width: '44px', height: '44px', borderRadius: '50%',
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              fontWeight: '800', fontSize: '1rem', color: 'var(--accent-gold)'
            }}>
              {profile.level}
            </div>
          </div>

          <h2 style={{ fontSize: '1.6rem', margin: '5px 0 0', fontFamily: "'Playfair Display', serif", textAlign: 'center' }}>
            {profile.username}
          </h2>
          <div style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>{profile.email}</div>

          <div className="gold-divider" style={{ width: '100%' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
            <Zap size={16} color="var(--accent-gold)" />
            <span>Encore Points:</span>
            <span style={{ color: 'var(--accent-gold)', fontWeight: '700' }}>{profile.points?.toLocaleString()}</span>
          </div>

          {/* XP Bar */}
          <div style={{ width: '100%', marginTop: '5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '6px' }}>
              <span>Act {profile.level}</span>
              <span>Act {profile.level + 1}</span>
            </div>
            <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{
                width: `${xpProgress}%`, height: '100%',
                background: 'linear-gradient(90deg, var(--accent-burgundy), var(--accent-gold))',
                borderRadius: '3px', transition: 'width 1s ease'
              }} />
            </div>
          </div>
        </div>

        {/* Right - Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>

          {/* Tab Navigation */}
          <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '5px', border: '1px solid var(--border-glass)' }}>
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                flex: 1, padding: '10px 16px', borderRadius: '9px', border: 'none',
                cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '0.85rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
                background: activeTab === tab.id
                  ? 'linear-gradient(135deg, var(--accent-maroon), var(--accent-velvet))'
                  : 'transparent',
                color: activeTab === tab.id ? 'var(--accent-gold)' : 'var(--text-secondary)',
                fontWeight: activeTab === tab.id ? '600' : '400',
                transition: 'all 0.3s',
              }}>
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* Streak Card (always visible) */}
          <div className="velvet-panel" style={{ padding: '22px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <div>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '10px', fontFamily: "'Playfair Display', serif" }}>
                <Flame size={20} color="var(--accent-crimson)" /> Attendance Streak
              </h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Standing ovation! Keep attending to unlock backstage access.
              </p>
            </div>
            <div style={{
              fontSize: '3.2rem', fontWeight: '800', color: 'var(--accent-crimson)',
              textShadow: '0 0 15px rgba(160,48,63,0.4)', fontFamily: "'Playfair Display', serif"
            }}>
              {profile.bookingStreak}
            </div>
          </div>

          {/* TAB: Badges */}
          {activeTab === 'badges' && (
            <div className="velvet-panel" style={{ padding: '28px', flex: 1 }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px', fontFamily: "'Playfair Display', serif" }}>
                <Award size={22} color="var(--accent-gold)" /> Awards & Accolades
              </h3>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {profile.badges.map((badge, i) => (
                  <div key={i} style={{
                    background: 'rgba(212,175,55,0.05)', border: '1px solid var(--border-glass)',
                    padding: '20px', borderRadius: '12px', width: '140px', textAlign: 'center',
                    transition: 'all 0.3s', cursor: 'default'
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-gold)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(212,175,55,0.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-glass)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    <div style={{
                      width: '55px', height: '55px', margin: '0 auto 12px', borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--accent-burgundy), var(--accent-velvet))',
                      border: '2px solid var(--accent-gold)',
                      display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.4rem'
                    }}>🏆</div>
                    <div style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.85rem' }}>{badge}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: Show Bookings */}
          {activeTab === 'event-bookings' && (
            <div className="velvet-panel" style={{ padding: '28px', flex: 1 }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px', fontFamily: "'Playfair Display', serif" }}>
                <Ticket size={20} color="var(--accent-gold)" /> My Show Bookings
              </h3>
              {loadingBookings ? (
                <div style={{ color: 'var(--text-tertiary)', fontStyle: 'italic', textAlign: 'center', padding: '30px' }}>Loading bookings...</div>
              ) : eventBookings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-tertiary)' }}>
                  <Ticket size={36} style={{ marginBottom: '12px', opacity: 0.3 }} />
                  <div style={{ fontStyle: 'italic' }}>No show bookings yet.</div>
                  <Link to="/" style={{ color: 'var(--accent-gold)', fontSize: '0.88rem', marginTop: '10px', display: 'inline-block' }}>Browse Events →</Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {eventBookings.map(b => (
                    <div key={b.id} style={{
                      display: 'flex', gap: '14px', alignItems: 'flex-start',
                      padding: '16px', borderRadius: '10px',
                      background: 'rgba(212,175,55,0.03)', border: '1px solid var(--border-glass)',
                      transition: 'border-color 0.3s'
                    }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(212,175,55,0.3)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-glass)'}
                    >
                      {b.poster && (
                        <img src={b.poster} alt={b.eventTitle} style={{ width: '52px', height: '72px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
                          onError={e => e.target.style.display = 'none'} />
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: '700', fontSize: '0.95rem', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.eventTitle}</div>
                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '0.77rem', color: 'var(--text-tertiary)', marginBottom: '6px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={11} /> {b.venue}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={11} /> {new Date(b.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Ticket size={11} /> Seats: {b.seats?.join(', ')}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                          <span style={{ fontWeight: '700', color: 'var(--accent-gold)', fontSize: '0.95rem' }}>₹{b.amount?.toLocaleString('en-IN')}</span>
                          <span style={{
                            padding: '2px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '600',
                            background: b.status === 'confirmed' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                            color: b.status === 'confirmed' ? '#10b981' : '#f59e0b',
                            border: `1px solid ${b.status === 'confirmed' ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
                          }}>{b.status}</span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>#{b.id}</span>
                        </div>
                      </div>
                      <TicketQRCode bookingId={b.id} label="Show ticket QR" size={74} compact />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: Venue Bookings */}
          {activeTab === 'venue-bookings' && (
            <div className="velvet-panel" style={{ padding: '28px', flex: 1 }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px', fontFamily: "'Playfair Display', serif" }}>
                <Building2 size={20} color="var(--accent-gold)" /> My Venue Bookings
              </h3>
              {loadingBookings ? (
                <div style={{ color: 'var(--text-tertiary)', fontStyle: 'italic', textAlign: 'center', padding: '30px' }}>Loading bookings...</div>
              ) : venueBookings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-tertiary)' }}>
                  <PartyPopper size={36} style={{ marginBottom: '12px', opacity: 0.3 }} />
                  <div style={{ fontStyle: 'italic' }}>No venue bookings yet.</div>
                  <Link to="/venues" style={{ color: 'var(--accent-gold)', fontSize: '0.88rem', marginTop: '10px', display: 'inline-block' }}>Browse Venues →</Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {venueBookings.map(b => (
                    <div key={b.id} style={{
                      display: 'flex', gap: '14px', alignItems: 'flex-start',
                      padding: '16px', borderRadius: '10px',
                      background: 'rgba(212,175,55,0.03)', border: '1px solid var(--border-glass)',
                      transition: 'border-color 0.3s'
                    }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(212,175,55,0.3)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-glass)'}
                    >
                      {b.venueImage && (
                        <img src={b.venueImage} alt={b.venueName} style={{ width: '72px', height: '52px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
                          onError={e => e.target.style.display = 'none'} />
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: '700', fontSize: '0.95rem' }}>{b.venueName}</span>
                          <span style={{ fontSize: '1rem' }}>{TYPE_ICONS[b.venueType] || '🏢'}</span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', background: 'rgba(255,255,255,0.04)', padding: '1px 7px', borderRadius: '4px', border: '1px solid var(--border-glass)' }}>
                            {TYPE_LABELS[b.venueType] || b.venueType}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '0.77rem', color: 'var(--text-tertiary)', marginBottom: '6px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><PartyPopper size={11} /> {b.purpose}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={11} /> {new Date(b.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={11} /> {b.timeSlot} · {b.hours}hrs</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Users size={11} /> {b.guestCount} guests</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                          <span style={{ fontWeight: '700', color: 'var(--accent-gold)', fontSize: '0.95rem' }}>₹{b.amount?.toLocaleString('en-IN')}</span>
                          <span style={{
                            padding: '2px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '600',
                            background: 'rgba(16,185,129,0.1)', color: '#10b981',
                            border: '1px solid rgba(16,185,129,0.3)',
                          }}>confirmed</span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>#{b.id}</span>
                        </div>
                        {b.notes && (
                          <div style={{ marginTop: '6px', fontSize: '0.75rem', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                            📝 {b.notes}
                          </div>
                        )}
                      </div>
                      <TicketQRCode bookingId={b.id} label="Venue booking QR" size={74} compact />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
