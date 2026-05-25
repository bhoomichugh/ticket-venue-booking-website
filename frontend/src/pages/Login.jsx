import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) { setError(err.message); }
    finally { setIsLoading(false); }
  };

  const inputStyle = {
    width: '100%', padding: '14px 16px', background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-glass)', borderRadius: '10px',
    color: 'var(--text-primary)', fontSize: '1rem', outline: 'none',
    fontFamily: "'Inter', sans-serif", transition: 'border-color 0.3s, box-shadow 0.3s'
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px', position: 'relative', overflow: 'hidden' }}>
      {/* Spotlight effects */}
      <div style={{ position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', width: '500px', height: '500px', background: 'radial-gradient(ellipse, rgba(212,175,55,0.08), transparent 60%)', pointerEvents: 'none' }}></div>
      <div style={{ position: 'absolute', bottom: '10%', left: '15%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(139,26,26,0.08), transparent 60%)', pointerEvents: 'none' }}></div>
      <div style={{ position: 'absolute', bottom: '20%', right: '15%', width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(114,47,55,0.07), transparent 60%)', pointerEvents: 'none' }}></div>

      <div className="velvet-panel" style={{ width: '100%', maxWidth: '440px', padding: '50px 40px', position: 'relative', zIndex: 1 }}>
        {/* Theater Logo */}
        <div style={{ textAlign: 'center', marginBottom: '35px' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '12px' }}>🎬</div>
          <h1 style={{ fontSize: '2rem', margin: '0 0 6px', fontFamily: "'Playfair Display', serif" }}>
            Welcome to <span className="text-theater">Rangmanch</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontStyle: 'italic' }}>
            Your seat, your show. Book now!
          </p>
        </div>

        {error && (
          <div style={{ background: 'rgba(160,48,63,0.1)', border: '1px solid rgba(160,48,63,0.3)', borderRadius: '10px', padding: '12px', marginBottom: '20px', color: 'var(--accent-crimson)', fontSize: '0.9rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Email</label>
            <input id="login-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="patron@rangmanch.in" required style={inputStyle}
              onFocus={e => { e.target.style.borderColor = 'var(--accent-gold)'; e.target.style.boxShadow = '0 0 12px rgba(212,175,55,0.1)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--border-glass)'; e.target.style.boxShadow = 'none'; }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input id="login-password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required style={{ ...inputStyle, paddingRight: '50px' }}
                onFocus={e => { e.target.style.borderColor = 'var(--accent-gold)'; e.target.style.boxShadow = '0 0 12px rgba(212,175,55,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--border-glass)'; e.target.style.boxShadow = 'none'; }}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Demo hint */}
          <div style={{ background: 'rgba(212,175,55,0.05)', border: '1px solid rgba(212,175,55,0.12)', borderRadius: '8px', padding: '12px 14px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--accent-gold)' }}>Demo Login:</strong><br />
            Patron: <code style={{ color: 'var(--accent-gold)' }}>user@rangmanch.in</code> / <code style={{ color: 'var(--accent-gold)' }}>password</code><br />
            Manager: <code style={{ color: 'var(--accent-crimson)' }}>admin@rangmanch.in</code> / <code style={{ color: 'var(--accent-crimson)' }}>admin123</code>
          </div>

          <button type="submit" className="btn-primary" disabled={isLoading} style={{ padding: '15px', fontSize: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', opacity: isLoading ? 0.7 : 1 }}>
            {isLoading ? 'Entering...' : <><LogIn size={18} /> Enter the Theater</>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '28px', color: 'var(--text-secondary)' }}>
          First time here?{' '}
          <Link to="/signup" style={{ color: 'var(--accent-gold)', textDecoration: 'none', fontWeight: '600' }}
            onMouseEnter={e => e.target.style.textShadow = '0 0 8px rgba(212,175,55,0.4)'}
            onMouseLeave={e => e.target.style.textShadow = 'none'}>
            Get Your Pass
          </Link>
        </p>
      </div>
    </div>
  );
}
