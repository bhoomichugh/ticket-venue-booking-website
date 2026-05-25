import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, Mic, Star, Clock, MapPin, ChevronRight, ChevronLeft, Globe } from 'lucide-react';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const recognitionRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/categories').then(r => r.json()).then(setCategories).catch(() => {});
    fetch('http://localhost:5000/api/events').then(r => r.json()).then(d => { setAllEvents(d); setEvents(d); }).catch(() => {});
    initSpeech();
  }, []);

  useEffect(() => {
    let url = 'http://localhost:5000/api/events?';
    if (activeCategory) url += `category=${activeCategory}&`;
    if (searchQuery) url += `search=${searchQuery}`;
    fetch(url).then(r => r.json()).then(setEvents).catch(() => {});
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    const popular = allEvents.filter(e => e.popular);
    if (popular.length === 0) return;
    const timer = setInterval(() => setFeaturedIdx(i => (i + 1) % popular.length), 5000);
    return () => clearInterval(timer);
  }, [allEvents]);

  const initSpeech = () => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SR();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onresult = (e) => setSearchQuery(e.results[0][0].transcript);
    }
  };

  const popularEvents = allEvents.filter(e => e.popular);
  const featured = popularEvents[featuredIdx] || popularEvents[0];

  return (
    <div style={{ minHeight: '80vh' }}>

      {/* HERO */}
      <div className="hero-section">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', margin: '0 0 12px', lineHeight: 1.15 }}>
            India's Largest <span className="text-gradient">Stage</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 30px', lineHeight: 1.6 }}>
            Bollywood blockbusters, theater, classical dance, stand-up comedy and live concerts, all under one roof.
          </p>

          {/* Search */}
          <div className="velvet-panel" style={{ maxWidth: '650px', margin: '0 auto', padding: '10px 10px 10px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Search size={20} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
            <input
              type="text" placeholder={isListening ? 'Listening...' : 'Search movies, shows, artists, venues...'}
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '1rem', outline: 'none', fontFamily: "'Poppins', sans-serif" }}
            />
            <button onClick={() => isListening ? recognitionRef.current?.stop() : recognitionRef.current?.start()}
              style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--accent-gold)', background: isListening ? 'rgba(255,111,0,0.15)' : 'transparent', color: 'var(--accent-gold)', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', transition: 'all 0.3s', flexShrink: 0 }}>
              <Mic size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="container">

        {/* FEATURED BANNER */}
        {featured && (
          <div className="velvet-panel rangoli-border" style={{
            margin: '-30px 0 35px', padding: '0', overflow: 'hidden', position: 'relative', display: 'flex', minHeight: '220px'
          }}>
            <img src={featured.poster} alt={featured.title}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3 }}
              onError={e => { e.target.style.display = 'none'; }}
            />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(10,4,6,0.97) 0%, rgba(10,4,6,0.8) 55%, rgba(10,4,6,0.3) 100%)' }}></div>

            <div style={{ position: 'relative', zIndex: 1, padding: '35px 40px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span style={{ background: 'var(--accent-saffron)', color: 'white', padding: '3px 12px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Trending Now</span>
                <span style={{ color: 'var(--accent-gold)', fontSize: '0.85rem' }}>{featured.rating} / 5</span>
              </div>
              <h2 style={{ fontSize: '2rem', margin: '0 0 8px', color: 'white' }}>{featured.title}</h2>
              <div style={{ display: 'flex', gap: '18px', color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', flexWrap: 'wrap', marginBottom: '18px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Globe size={14} /> {featured.language}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><MapPin size={14} /> {featured.venue}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Clock size={14} /> {new Date(featured.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <Link to={`/event/${featured.id}`}>
                  <button className="btn-primary" style={{ padding: '10px 28px' }}>Book Now ₹{featured.basePrice}</button>
                </Link>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>
                  {featuredIdx + 1} / {popularEvents.length}
                </span>
              </div>
            </div>

            {/* Featured poster thumbnail on right */}
            <div style={{ position: 'relative', zIndex: 1, width: '160px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 20px 20px 0' }}>
              <img src={featured.poster} alt={featured.title}
                style={{ width: '130px', height: '180px', objectFit: 'cover', borderRadius: '8px', border: '2px solid var(--border-glass)', boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }}
                onError={e => { e.target.style.display = 'none'; }}
              />
            </div>

            {/* Nav arrows */}
            <div style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 2 }}>
              <button onClick={() => setFeaturedIdx(i => (i - 1 + popularEvents.length) % popularEvents.length)} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ChevronLeft size={16} /></button>
              <button onClick={() => setFeaturedIdx(i => (i + 1) % popularEvents.length)} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ChevronRight size={16} /></button>
            </div>

            {/* Dots */}
            <div style={{ position: 'absolute', bottom: '12px', left: '40px', display: 'flex', gap: '6px', zIndex: 2 }}>
              {popularEvents.slice(0, 10).map((_, i) => (
                <div key={i} onClick={() => setFeaturedIdx(i)} style={{ width: i === featuredIdx ? '20px' : '6px', height: '6px', borderRadius: '3px', background: i === featuredIdx ? 'var(--accent-gold)' : 'rgba(255,255,255,0.25)', cursor: 'pointer', transition: 'all 0.3s' }}></div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORY TABS */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '30px', overflowX: 'auto', paddingBottom: '5px' }}>
          <button onClick={() => setActiveCategory('')}
            className={`category-pill ${activeCategory === '' ? 'active' : ''}`}>
            All Shows <span style={{ opacity: 0.5, fontSize: '0.78rem', marginLeft: '4px' }}>({allEvents.length})</span>
          </button>
          {categories.map(c => (
            <button key={c.id} onClick={() => setActiveCategory(c.id)}
              className={`category-pill ${activeCategory === c.id ? 'active' : ''}`}>
              {c.label} <span style={{ opacity: 0.5, fontSize: '0.78rem', marginLeft: '4px' }}>({c.count})</span>
            </button>
          ))}
        </div>

        {/* SECTION HEADER */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '22px' }}>
          <Star size={18} color="var(--accent-gold)" />
          <h2 style={{ fontSize: '1.3rem', margin: 0 }}>
            {activeCategory ? categories.find(c => c.id === activeCategory)?.label || 'Shows' : 'Now Showing'}
          </h2>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-glass)' }}></div>
          <span style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>{events.length} shows</span>
        </div>

        {/* EVENTS GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '22px', paddingBottom: '50px' }}>
          {events.length === 0 ? (
            <div style={{ textAlign: 'center', gridColumn: '1 / -1', padding: '60px 20px', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
              No shows found for this selection.
            </div>
          ) : (
            events.map((event) => (
              <Link to={`/event/${event.id}`} key={event.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="show-card" style={{ height: '340px', display: 'flex', flexDirection: 'column' }}>
                  {/* Poster Image */}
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
                      <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'linear-gradient(135deg, var(--accent-saffron), var(--accent-gold))', color: '#0e0608', padding: '2px 8px', borderRadius: '4px', fontSize: '0.68rem', fontWeight: '800', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                        Hot
                      </div>
                    )}

                    <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--accent-gold)' }}>
                      {event.rating} / 5
                    </div>

                    <div style={{ position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.68rem', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      {event.language}
                    </div>
                  </div>

                  {/* Info */}
                  <div style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 6px', fontSize: '0.95rem', lineHeight: 1.3, fontFamily: "'Playfair Display', serif", overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {event.title}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', color: 'var(--text-tertiary)', fontSize: '0.76rem', marginBottom: 'auto' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <MapPin size={11} /> {event.venue}
                      </span>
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
            ))
          )}
        </div>
      </div>
    </div>
  );
}
