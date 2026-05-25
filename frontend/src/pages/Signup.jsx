import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Eye, EyeOff, Check } from 'lucide-react';

export default function Signup() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const checks = [
    { label: 'At least 6 characters', met: password.length >= 6 },
    { label: 'Contains a number', met: /\d/.test(password) },
    { label: 'Passwords match', met: password.length > 0 && password === confirmPassword },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setIsLoading(true);
    try { await signup(username, email, password); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setIsLoading(false); }
  };

  const inputStyle = {
    width: '100%', padding: '14px 16px', background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-glass)', borderRadius: '10px',
    color: 'var(--text-primary)', fontSize: '1rem', outline: 'none',
    fontFamily: "'Inter', sans-serif", transition: 'border-color 0.3s, box-shadow 0.3s'
  };
  const focusH = e => { e.target.style.borderColor = 'var(--accent-gold)'; e.target.style.boxShadow = '0 0 12px rgba(212,175,55,0.1)'; };
  const blurH = e => { e.target.style.borderColor = 'var(--border-glass)'; e.target.style.boxShadow = 'none'; };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '5%', right: '30%', width: '400px', height: '400px', background: 'radial-gradient(ellipse, rgba(114,47,55,0.08), transparent 60%)', pointerEvents: 'none' }}></div>
      <div style={{ position: 'absolute', bottom: '10%', left: '20%', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(212,175,55,0.06), transparent 60%)', pointerEvents: 'none' }}></div>

      <div className="velvet-panel" style={{ width: '100%', maxWidth: '460px', padding: '45px 40px', position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🎟️</div>
          <h1 style={{ fontSize: '1.9rem', margin: '0 0 6px', fontFamily: "'Playfair Display', serif" }}>
            Join <span className="text-theater">Rangmanch</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontStyle: 'italic' }}>Create your patron account</p>
        </div>

        {error && (
          <div style={{ background: 'rgba(160,48,63,0.1)', border: '1px solid rgba(160,48,63,0.3)', borderRadius: '10px', padding: '12px', marginBottom: '18px', color: 'var(--accent-crimson)', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '7px', color: 'var(--text-secondary)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Stage Name</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="TheaterLover_42" required style={inputStyle} onFocus={focusH} onBlur={blurH} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '7px', color: 'var(--text-secondary)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="patron@rangmanch.in" required style={inputStyle} onFocus={focusH} onBlur={blurH} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '7px', color: 'var(--text-secondary)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required style={{ ...inputStyle, paddingRight: '50px' }} onFocus={focusH} onBlur={blurH} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '7px', color: 'var(--text-secondary)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Confirm Password</label>
            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" required style={inputStyle} onFocus={focusH} onBlur={blurH} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {checks.map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
                <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: c.met ? 'var(--accent-gold)' : 'rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'center', alignItems: 'center', transition: 'all 0.3s', boxShadow: c.met ? '0 0 6px rgba(212,175,55,0.3)' : 'none' }}>
                  {c.met && <Check size={10} color="#0d0a0b" />}
                </div>
                <span style={{ color: c.met ? 'var(--accent-gold)' : 'var(--text-tertiary)', transition: 'color 0.3s' }}>{c.label}</span>
              </div>
            ))}
          </div>

          <button type="submit" className="btn-primary" disabled={isLoading} style={{ padding: '15px', fontSize: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', opacity: isLoading ? 0.7 : 1, marginTop: '4px' }}>
            {isLoading ? 'Creating...' : <><UserPlus size={18} /> Get Your Pass</>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-secondary)' }}>
          Already a patron?{' '}
          <Link to="/login" style={{ color: 'var(--accent-gold)', textDecoration: 'none', fontWeight: '600' }}
            onMouseEnter={e => e.target.style.textShadow = '0 0 8px rgba(212,175,55,0.4)'}
            onMouseLeave={e => e.target.style.textShadow = 'none'}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
