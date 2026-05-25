import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Users, Building2, Filter, Wifi, Car, UtensilsCrossed, Armchair, PartyPopper } from 'lucide-react';

const typeIcons = {
  cinema:      '🎬',
  theater:     '🎭',
  auditorium:  '🏛️',
  stadium:     '🏟️',
  'open-air':  '🌙',
  banquet:     '🥂',
  rooftop:     '🌆',
  party_lawn:  '🌿',
  conference:  '💼',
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

const amenityIcons = {
  'Parking': <Car size={12} />,
  'WiFi': <Wifi size={12} />,
  'Food Court': <UtensilsCrossed size={12} />,
  'Recliner Seats': <Armchair size={12} />,
};

export default function Venues() {
  const [venues, setVenues] = useState([]);
  const [allVenues, setAllVenues] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [filterType, setFilterType] = useState('');
  const [cities, setCities] = useState([]);
  const [types, setTypes] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/venues')
      .then(r => r.json())
      .then(data => {
        setAllVenues(data);
        setVenues(data);
        const uniqueCities = [...new Set(data.map(v => v.city))];
        const uniqueTypes = [...new Set(data.map(v => v.type))];
        setCities(uniqueCities);
        setTypes(uniqueTypes);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let url = 'http://localhost:5000/api/venues?';
    if (filterCity) url += `city=${filterCity}&`;
    if (filterType) url += `type=${filterType}&`;
    if (search) url += `search=${search}`;
    fetch(url).then(r => r.json()).then(setVenues).catch(() => {});
  }, [filterCity, filterType, search]);

  return (
    <div style={{ minHeight: '80vh' }}>

      {/* HERO */}
      <div className="hero-section">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', margin: '0 0 12px', lineHeight: 1.15 }}>
            Our <span className="text-gradient">Venues</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 30px', lineHeight: 1.6 }}>
            Discover premium theaters, cinemas, and auditoriums across India.
          </p>

          {/* Search */}
          <div className="velvet-panel" style={{ maxWidth: '650px', margin: '0 auto', padding: '10px 10px 10px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Search size={20} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
            <input
              type="text" placeholder="Search venues by name, city..."
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '1rem', outline: 'none', fontFamily: "'Poppins', sans-serif" }}
            />
          </div>
        </div>
      </div>

      <div className="container">

        {/* PARTY VENUES HIGHLIGHT BANNER */}
        {venues.some(v => v.bookable) && !filterType && !filterCity && !search && (
          <div style={{
            marginBottom: '30px', padding: '20px 28px', borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(212,175,55,0.08), rgba(139,26,26,0.08))',
            border: '1px solid rgba(212,175,55,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ fontSize: '2.2rem' }}>🎉</div>
              <div>
                <div style={{ fontWeight: '700', fontSize: '1.05rem', color: 'var(--accent-gold)', marginBottom: '4px' }}>Host Your Next Event</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Banquet halls, rooftops & party lawns available for private hire</div>
              </div>
            </div>
            <button onClick={() => setFilterType('banquet')} className="btn-primary" style={{ padding: '10px 22px', display: 'flex', alignItems: 'center', gap: '7px', whiteSpace: 'nowrap' }}>
              <PartyPopper size={15} /> View Party Venues
            </button>
          </div>
        )}

        {/* FILTERS */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '30px 0 25px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-gold)', fontSize: '0.9rem' }}>
            <Filter size={16} /> Filters
          </div>

          {/* City filter */}
          <select
            value={filterCity}
            onChange={e => setFilterCity(e.target.value)}
            style={{
              padding: '8px 16px', borderRadius: '20px', border: '1px solid var(--border-glass)',
              background: filterCity ? 'linear-gradient(135deg, var(--accent-maroon), var(--accent-velvet))' : 'var(--bg-secondary)',
              color: filterCity ? 'var(--accent-gold)' : 'var(--text-secondary)',
              cursor: 'pointer', fontSize: '0.88rem', fontFamily: "'Poppins', sans-serif", outline: 'none',
              transition: 'all 0.3s'
            }}
          >
            <option value="">All Cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* Type filter */}
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            style={{
              padding: '8px 16px', borderRadius: '20px', border: '1px solid var(--border-glass)',
              background: filterType ? 'linear-gradient(135deg, var(--accent-maroon), var(--accent-velvet))' : 'var(--bg-secondary)',
              color: filterType ? 'var(--accent-gold)' : 'var(--text-secondary)',
              cursor: 'pointer', fontSize: '0.88rem', fontFamily: "'Poppins', sans-serif", outline: 'none',
              transition: 'all 0.3s'
            }}
          >
            <option value="">All Types</option>
            {types.map(t => <option key={t} value={t}>{typeLabels[t] || t}</option>)}
          </select>

          {(filterCity || filterType || search) && (
            <button
              onClick={() => { setFilterCity(''); setFilterType(''); setSearch(''); }}
              style={{
                padding: '8px 16px', borderRadius: '20px', border: '1px solid var(--accent-crimson)',
                background: 'transparent', color: 'var(--accent-crimson)', cursor: 'pointer',
                fontSize: '0.85rem', fontFamily: "'Poppins', sans-serif", transition: 'all 0.3s'
              }}
            >
              Clear Filters
            </button>
          )}

          <span style={{ marginLeft: 'auto', color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
            {venues.length} venue{venues.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* SECTION HEADER */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '22px' }}>
          <Building2 size={18} color="var(--accent-gold)" />
          <h2 style={{ fontSize: '1.3rem', margin: 0 }}>
            {filterCity || filterType ? 'Filtered Venues' : 'All Venues'}
          </h2>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-glass)' }}></div>
        </div>

        {/* VENUES GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '22px', paddingBottom: '50px' }}>
          {venues.length === 0 ? (
            <div style={{ textAlign: 'center', gridColumn: '1 / -1', padding: '60px 20px', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
              No venues found for this selection.
            </div>
          ) : (
            venues.map(venue => (
              <Link to={`/venue/${venue.id}`} key={venue.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="show-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  {/* Venue Image */}
                  <div style={{ height: '180px', position: 'relative', overflow: 'hidden', background: '#1a0e12' }}>
                    <img
                      src={venue.image}
                      alt={venue.name}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.4s ease' }}
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80'; }}
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.6) 100%)' }}></div>

                    {/* Type badge */}
                    <div style={{
                      position: 'absolute', top: '10px', right: '10px',
                      background: 'linear-gradient(135deg, var(--accent-saffron), var(--accent-gold))',
                      color: '#0e0608', padding: '3px 10px', borderRadius: '4px',
                      fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.5px', textTransform: 'uppercase',
                      display: 'flex', alignItems: 'center', gap: '4px'
                    }}>
                      {typeIcons[venue.type] || '🏢'} {typeLabels[venue.type] || venue.type}
                    </div>

                    {/* Capacity badge */}
                    <div style={{
                      position: 'absolute', bottom: '10px', right: '10px',
                      background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)',
                      padding: '3px 10px', borderRadius: '4px', fontSize: '0.75rem',
                      color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', gap: '4px'
                    }}>
                      <Users size={12} /> {venue.capacity}
                    </div>

                    {/* City badge */}
                    <div style={{
                      position: 'absolute', bottom: '10px', left: '10px',
                      background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)',
                      padding: '3px 10px', borderRadius: '4px', fontSize: '0.72rem',
                      color: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', gap: '4px'
                    }}>
                      <MapPin size={11} /> {venue.city}
                    </div>
                  </div>

                  {/* Info */}
                  <div style={{ padding: '16px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', lineHeight: 1.3, fontFamily: "'Playfair Display', serif" }}>
                      {venue.name}
                    </h3>
                    <p style={{ margin: '0 0 10px', color: 'var(--text-tertiary)', fontSize: '0.78rem', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {venue.description}
                    </p>

                    {/* Amenities pills */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      {venue.amenities.slice(0, 4).map((a, i) => (
                        <span key={i} style={{
                          padding: '2px 8px', borderRadius: '4px', fontSize: '0.68rem',
                          background: 'rgba(212,175,55,0.06)', border: '1px solid var(--border-glass)',
                          color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '3px'
                        }}>
                          {amenityIcons[a] || null} {a}
                        </span>
                      ))}
                      {venue.amenities.length > 4 && (
                        <span style={{ padding: '2px 8px', fontSize: '0.68rem', color: 'var(--text-tertiary)' }}>
                          +{venue.amenities.length - 4} more
                        </span>
                      )}
                    </div>

                    <div className="gold-divider" style={{ margin: '0 0 10px' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        <MapPin size={13} /> {venue.address}
                      </span>
                      {venue.bookable ? (
                        <Link to={`/venue/${venue.id}/book`} onClick={e => e.stopPropagation()} style={{ textDecoration: 'none', flexShrink: 0 }}>
                          <span className="btn-primary" style={{ padding: '5px 14px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <PartyPopper size={11} /> Book
                          </span>
                        </Link>
                      ) : (
                        <span className="btn-primary" style={{ padding: '5px 14px', fontSize: '0.72rem', flexShrink: 0 }}>View Details</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
