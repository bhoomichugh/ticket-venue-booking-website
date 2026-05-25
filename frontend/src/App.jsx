import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { User, Home as HomeIcon, LogOut, Shield, Building2 } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';
import Home from './pages/Home';
import EventDetails from './pages/EventDetails';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Admin from './pages/Admin';
import Venues from './pages/Venues';
import VenueDetails from './pages/VenueDetails';
import VenueBooking from './pages/VenueBooking';



function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

function App() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const showNav = user !== null;

  return (
    <>
      {/* Curtain side decorations */}
      <div className="curtain-left"></div>
      <div className="curtain-right"></div>

      {showNav && (
        <nav className="velvet-panel" style={{
          position: 'fixed', top: '16px', left: '50%', transform: 'translateX(-50%)',
          width: '92%', maxWidth: '960px', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', padding: '12px 28px', zIndex: 100
        }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: 'var(--text-primary)' }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontFamily: "'Playfair Display', serif", background: 'linear-gradient(135deg, var(--accent-gold), var(--accent-saffron))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '0.05em' }}>
              Rangmanch
            </h2>
          </Link>

          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <Link to="/" style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px', transition: 'color 0.3s', fontSize: '0.9rem' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-gold)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-primary)'}>
              <HomeIcon size={17} /> Home
            </Link>

            <Link to="/venues" style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px', transition: 'color 0.3s', fontSize: '0.9rem' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-gold)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-primary)'}>
              <Building2 size={17} /> Venues
            </Link>

            {user?.role === 'admin' && (
              <Link to="/admin" style={{ color: 'var(--accent-crimson)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.9rem', fontWeight: '600' }}
                onMouseEnter={e => e.currentTarget.style.textShadow = '0 0 8px rgba(160,48,63,0.5)'}
                onMouseLeave={e => e.currentTarget.style.textShadow = 'none'}>
                <Shield size={17} /> Admin
              </Link>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`theme-toggle ${isDark ? 'dark' : 'light'}`}
              title={isDark ? 'Matinee Mode' : 'Evening Mode'}
            >
              <div className="toggle-knob">
                {isDark ? '🌙' : '☀️'}
              </div>
            </button>

            <Link to="/profile" style={{ textDecoration: 'none' }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: user?.role === 'admin'
                  ? 'linear-gradient(135deg, var(--accent-crimson), var(--accent-burgundy))'
                  : 'linear-gradient(135deg, var(--accent-gold), var(--accent-burgundy))',
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                border: '2px solid var(--accent-gold)',
                transition: 'box-shadow 0.3s'
              }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 12px rgba(212,175,55,0.4)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
              >
                <User size={16} color="var(--text-primary)" />
              </div>
            </Link>

            <button onClick={handleLogout} style={{
              background: 'transparent', border: '1px solid var(--border-glass)',
              borderRadius: '8px', padding: '7px 14px', color: 'var(--text-secondary)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
              fontSize: '0.85rem', transition: 'all 0.3s', fontFamily: 'Inter, sans-serif'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-crimson)'; e.currentTarget.style.color = 'var(--accent-crimson)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-glass)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}>
              <LogOut size={15} /> Exit
            </button>
          </div>
        </nav>
      )}

      <div style={{ paddingTop: showNav ? '90px' : '0', paddingBottom: '50px' }}>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/event/:id" element={<ProtectedRoute><EventDetails /></ProtectedRoute>} />
          <Route path="/venues" element={<ProtectedRoute><Venues /></ProtectedRoute>} />
          <Route path="/venue/:id" element={<ProtectedRoute><VenueDetails /></ProtectedRoute>} />
          <Route path="/venue/:id/book" element={<ProtectedRoute><VenueBooking /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
