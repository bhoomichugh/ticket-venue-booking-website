import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Shield, Users, Calendar, TrendingUp, DollarSign, Activity, BarChart3, Settings, Building2, Plus, Edit, Trash2, X, PartyPopper } from 'lucide-react';

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [venues, setVenues] = useState([]);
  const [venueBookings, setVenueBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [showVenueModal, setShowVenueModal] = useState(false);
  const [editingVenue, setEditingVenue] = useState(null);
  const [venueForm, setVenueForm] = useState({ name: '', address: '', city: '', state: '', type: 'theater', capacity: 120, description: '', phone: '', email: '', image: '' });

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    fetchAdminData();
  }, [user]);

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, bookingsRes, venuesRes, vbRes] = await Promise.all([
        fetch('http://localhost:5000/api/admin/stats'),
        fetch('http://localhost:5000/api/admin/users'),
        fetch('http://localhost:5000/api/admin/bookings'),
        fetch('http://localhost:5000/api/admin/venues/analytics'),
        fetch('http://localhost:5000/api/admin/venue-bookings'),
      ]);
      setStats(await statsRes.json());
      setUsers(await usersRes.json());
      setBookings(await bookingsRes.json());
      setVenues(await venuesRes.json());
      setVenueBookings(await vbRes.json());
    } catch (err) { console.error('Failed to fetch admin data', err); }
  };

  const openAddVenue = () => {
    setEditingVenue(null);
    setVenueForm({ name: '', address: '', city: '', state: '', type: 'theater', capacity: 120, description: '', phone: '', email: '', image: '' });
    setShowVenueModal(true);
  };

  const openEditVenue = (v) => {
    setEditingVenue(v);
    setVenueForm({ name: v.name, address: v.address, city: v.city, state: v.state, type: v.type, capacity: v.capacity, description: v.description, phone: v.phone, email: v.email, image: v.image });
    setShowVenueModal(true);
  };

  const handleVenueSubmit = async () => {
    const url = editingVenue
      ? `http://localhost:5000/api/admin/venues/${editingVenue.id}`
      : 'http://localhost:5000/api/admin/venues';
    const method = editingVenue ? 'PUT' : 'POST';
    try {
      await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(venueForm) });
      setShowVenueModal(false);
      fetchAdminData();
    } catch (err) { console.error('Venue save failed', err); }
  };

  const handleDeleteVenue = async (id) => {
    if (!confirm('Delete this venue?')) return;
    try {
      await fetch(`http://localhost:5000/api/admin/venues/${id}`, { method: 'DELETE' });
      fetchAdminData();
    } catch (err) { console.error('Venue delete failed', err); }
  };

  const tabs = [
    { id: 'overview',        label: 'Overview',        icon: <BarChart3 size={18} /> },
    { id: 'venues',          label: 'Venues',          icon: <Building2 size={18} /> },
    { id: 'venue-bookings',  label: 'Hire Bookings',   icon: <PartyPopper size={18} /> },
    { id: 'users',           label: 'Patrons',         icon: <Users size={18} /> },
    { id: 'bookings',        label: 'Reservations',    icon: <Calendar size={18} /> },
    { id: 'settings',        label: 'Settings',        icon: <Settings size={18} /> },
  ];

  const statCards = stats ? [
    { label: 'Total Patrons', value: stats.totalUsers, icon: <Users size={24} />, color: 'var(--accent-gold)', delta: '+12%' },
    { label: 'Reservations', value: stats.totalBookings, icon: <Calendar size={24} />, color: 'var(--accent-burgundy)', delta: '+8%' },
    { label: 'Box Office', value: `₹${stats.revenue.toLocaleString('en-IN')}`, icon: <DollarSign size={24} />, color: 'var(--accent-crimson)', delta: '+23%' },
    { label: 'Active Shows', value: stats.activeEvents, icon: <Activity size={24} />, color: 'var(--accent-gold-light)', delta: '+2' },
  ] : [];

  return (
    <div className="container" style={{ padding: '20px', display: 'flex', gap: '28px', minHeight: '80vh' }}>

      {/* Sidebar */}
      <div className="velvet-panel" style={{ width: '230px', padding: '28px 14px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 10px', marginBottom: '18px' }}>
          <Shield size={22} color="var(--accent-crimson)" />
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontFamily: "'Playfair Display', serif" }}>
            <span style={{ color: 'var(--accent-crimson)' }}>Stage</span> Manager
          </h3>
        </div>

        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '11px',
              padding: '11px 14px', borderRadius: '10px',
              background: activeTab === tab.id ? 'linear-gradient(135deg, rgba(139,26,26,0.15), rgba(114,47,55,0.15))' : 'transparent',
              border: activeTab === tab.id ? '1px solid rgba(212,175,55,0.2)' : '1px solid transparent',
              color: activeTab === tab.id ? 'var(--accent-gold)' : 'var(--text-secondary)',
              cursor: 'pointer', fontSize: '0.92rem', fontWeight: activeTab === tab.id ? '600' : '400',
              transition: 'all 0.3s', width: '100%', textAlign: 'left', fontFamily: "'Inter', sans-serif"
            }}
            onMouseEnter={e => { if (activeTab !== tab.id) e.currentTarget.style.background = 'rgba(212,175,55,0.03)'; }}
            onMouseLeave={e => { if (activeTab !== tab.id) e.currentTarget.style.background = 'transparent'; }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}

        <div style={{ marginTop: 'auto', padding: '14px', borderTop: '1px solid var(--border-glass)' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>Signed in as</div>
          <div style={{ fontWeight: '600', color: 'var(--accent-gold)' }}>{user?.username}</div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: '0 0 5px', fontSize: '1.8rem', fontFamily: "'Playfair Display', serif" }}>
              {activeTab === 'overview' && 'Backstage Overview'}
              {activeTab === 'users' && 'Patron Registry'}
              {activeTab === 'bookings' && 'Reservation Ledger'}
              {activeTab === 'settings' && 'House Settings'}
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
              Manage your theater operations
            </p>
          </div>
          <div style={{
            padding: '7px 14px', borderRadius: '6px',
            background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)',
            color: 'var(--accent-gold)', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '8px'
          }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--accent-gold)', boxShadow: '0 0 6px var(--accent-gold)' }}></div>
            House Lights On
          </div>
        </div>

        {/* Overview */}
        {activeTab === 'overview' && stats && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '18px' }}>
              {statCards.map((card, i) => (
                <div key={i} className="velvet-panel" style={{ padding: '24px', position: 'relative', overflow: 'hidden', transition: 'transform 0.3s', cursor: 'default' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                  <div style={{ position: 'absolute', top: '-15px', right: '-15px', width: '60px', height: '60px', background: card.color, borderRadius: '50%', filter: 'blur(35px)', opacity: 0.15 }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                    <div style={{ color: card.color }}>{card.icon}</div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--accent-gold)', background: 'rgba(212,175,55,0.08)', padding: '2px 8px', borderRadius: '6px' }}>
                      <TrendingUp size={11} style={{ verticalAlign: 'middle', marginRight: '3px' }} />{card.delta}
                    </span>
                  </div>
                  <div style={{ fontSize: '1.9rem', fontWeight: '800', marginBottom: '4px', fontFamily: "'Playfair Display', serif" }}>{card.value}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{card.label}</div>
                </div>
              ))}
            </div>

            <div className="velvet-panel" style={{ padding: '28px' }}>
              <h3 style={{ margin: '0 0 20px', fontFamily: "'Playfair Display', serif" }}>Box Office Revenue (This Week)</h3>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px', height: '170px' }}>
                {stats.revenueTrend.map((val, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <div style={{
                      width: '100%', height: `${(val / Math.max(...stats.revenueTrend)) * 140}px`,
                      background: 'linear-gradient(to top, var(--accent-burgundy), var(--accent-gold))',
                      borderRadius: '6px 6px 3px 3px', transition: 'height 0.5s ease',
                      position: 'relative'
                    }}>
                      <span style={{ position: 'absolute', top: '-20px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.72rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>₹{val}</span>
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Patrons Tab */}
        {activeTab === 'users' && (
          <div className="velvet-panel" style={{ padding: '24px', overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                  {['Patron', 'Email', 'Role', 'Level', 'Bookings', 'Status'].map(h => (
                    <th key={h} style={{ padding: '11px 14px', textAlign: 'left', color: 'var(--text-tertiary)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-glass)', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(212,175,55,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '13px 14px', display: 'flex', alignItems: 'center', gap: '11px' }}>
                      <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: `linear-gradient(135deg, ${u.role === 'admin' ? 'var(--accent-crimson)' : 'var(--accent-gold)'}, var(--accent-burgundy))`, border: '1px solid var(--accent-gold)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                        {u.username.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: '600' }}>{u.username}</span>
                    </td>
                    <td style={{ padding: '13px 14px', color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td style={{ padding: '13px 14px' }}>
                      <span style={{
                        padding: '3px 10px', borderRadius: '5px', fontSize: '0.78rem', fontWeight: '600',
                        background: u.role === 'admin' ? 'rgba(160,48,63,0.12)' : 'rgba(212,175,55,0.08)',
                        color: u.role === 'admin' ? 'var(--accent-crimson)' : 'var(--accent-gold)',
                        border: `1px solid ${u.role === 'admin' ? 'rgba(160,48,63,0.25)' : 'rgba(212,175,55,0.15)'}`
                      }}>{u.role === 'admin' ? 'manager' : 'patron'}</span>
                    </td>
                    <td style={{ padding: '13px 14px', color: 'var(--accent-gold)', fontWeight: '600' }}>{u.level}</td>
                    <td style={{ padding: '13px 14px' }}>{u.totalBookings}</td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: u.active ? 'var(--accent-gold)' : 'var(--accent-crimson)', boxShadow: `0 0 5px ${u.active ? 'var(--accent-gold)' : 'var(--accent-crimson)'}` }}></div>
                        <span style={{ color: u.active ? 'var(--accent-gold)' : 'var(--accent-crimson)', fontSize: '0.83rem' }}>{u.active ? 'In House' : 'Away'}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Reservations Tab */}
        {activeTab === 'bookings' && (
          <div className="velvet-panel" style={{ padding: '24px', overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                  {['Ticket #', 'Patron', 'Show', 'Seats', 'Price', 'Date', 'Status'].map(h => (
                    <th key={h} style={{ padding: '11px 14px', textAlign: 'left', color: 'var(--text-tertiary)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((b, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-glass)', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(212,175,55,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '13px 14px', fontFamily: 'monospace', color: 'var(--accent-gold)' }}>{b.id}</td>
                    <td style={{ padding: '13px 14px' }}>{b.user}</td>
                    <td style={{ padding: '13px 14px', fontWeight: '500' }}>{b.event}</td>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {b.seats.map(s => (<span key={s} style={{ background: 'var(--bg-secondary)', padding: '2px 7px', borderRadius: '4px', fontSize: '0.78rem', border: '1px solid var(--border-glass)' }}>{s}</span>))}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px', fontWeight: '600', color: 'var(--accent-gold)' }}>₹{b.amount}</td>
                    <td style={{ padding: '13px 14px', color: 'var(--text-secondary)' }}>{b.date}</td>
                    <td style={{ padding: '13px 14px' }}>
                      <span style={{
                        padding: '3px 10px', borderRadius: '5px', fontSize: '0.78rem', fontWeight: '600',
                        background: b.status === 'confirmed' ? 'rgba(212,175,55,0.1)' : 'rgba(160,48,63,0.1)',
                        color: b.status === 'confirmed' ? 'var(--accent-gold)' : 'var(--accent-rose)',
                        border: `1px solid ${b.status === 'confirmed' ? 'rgba(212,175,55,0.2)' : 'rgba(160,48,63,0.2)'}`
                      }}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Venues Tab */}
        {activeTab === 'venues' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
              <button onClick={openAddVenue} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}>
                <Plus size={16} /> Add Venue
              </button>
            </div>
            <div className="velvet-panel" style={{ padding: '24px', overflow: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                    {['Venue', 'City', 'Type', 'Capacity', 'Events', 'Revenue', 'Occupancy', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '11px 14px', textAlign: 'left', color: 'var(--text-tertiary)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {venues.map((v, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-glass)', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(212,175,55,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '13px 14px', display: 'flex', alignItems: 'center', gap: '11px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                          <img src={v.image} alt={v.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                        </div>
                        <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{v.name}</span>
                      </td>
                      <td style={{ padding: '13px 14px', color: 'var(--text-secondary)' }}>{v.city}</td>
                      <td style={{ padding: '13px 14px' }}>
                        <span style={{ padding: '3px 10px', borderRadius: '5px', fontSize: '0.78rem', fontWeight: '600', background: 'rgba(212,175,55,0.08)', color: 'var(--accent-gold)', border: '1px solid rgba(212,175,55,0.15)', textTransform: 'capitalize' }}>{v.type}</span>
                      </td>
                      <td style={{ padding: '13px 14px', fontWeight: '600' }}>{v.capacity}</td>
                      <td style={{ padding: '13px 14px' }}>{v.totalEvents}</td>
                      <td style={{ padding: '13px 14px', fontWeight: '600', color: 'var(--accent-gold)' }}>₹{v.totalRevenue?.toLocaleString('en-IN')}</td>
                      <td style={{ padding: '13px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '60px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${v.occupancyRate}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-burgundy), var(--accent-gold))', borderRadius: '3px' }}></div>
                          </div>
                          <span style={{ fontSize: '0.82rem', color: 'var(--accent-gold)' }}>{v.occupancyRate}%</span>
                        </div>
                      </td>
                      <td style={{ padding: '13px 14px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => openEditVenue(v)} style={{ background: 'transparent', border: '1px solid var(--border-glass)', borderRadius: '6px', padding: '6px', cursor: 'pointer', color: 'var(--accent-gold)', transition: 'all 0.2s' }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-gold)'}
                            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-glass)'}>
                            <Edit size={14} />
                          </button>
                          <button onClick={() => handleDeleteVenue(v.id)} style={{ background: 'transparent', border: '1px solid var(--border-glass)', borderRadius: '6px', padding: '6px', cursor: 'pointer', color: 'var(--accent-crimson)', transition: 'all 0.2s' }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-crimson)'}
                            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-glass)'}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="velvet-panel" style={{ padding: '28px' }}>
            <h3 style={{ margin: '0 0 22px', fontFamily: "'Playfair Display', serif" }}>House Configuration</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { label: 'Intermission Mode', desc: 'Temporarily pause ticket sales', defaultChecked: false },
                { label: 'Mood Recommendations', desc: 'Suggest shows based on patron mood', defaultChecked: true },
                { label: 'Voice Box Office', desc: 'Enable voice-assisted ticket search', defaultChecked: true },
                { label: 'Dynamic Pricing', desc: 'Adjust prices based on seat demand', defaultChecked: true },
                { label: 'Seat Heatmap', desc: 'Show real-time popularity on seating chart', defaultChecked: true },
              ].map((setting, i) => (
                <div key={i} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '14px 18px', borderRadius: '10px',
                  background: 'rgba(212,175,55,0.02)', border: '1px solid var(--border-glass)'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', marginBottom: '3px' }}>{setting.label}</div>
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{setting.desc}</div>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px', cursor: 'pointer' }}>
                    <input type="checkbox" defaultChecked={setting.defaultChecked} style={{ opacity: 0, width: 0, height: 0 }}
                      onChange={(e) => {
                        const slider = e.target.nextElementSibling;
                        if (e.target.checked) {
                          slider.style.background = 'linear-gradient(135deg, var(--accent-burgundy), var(--accent-gold))';
                          slider.style.boxShadow = '0 0 8px rgba(212,175,55,0.2)';
                        } else {
                          slider.style.background = 'rgba(255,255,255,0.08)';
                          slider.style.boxShadow = 'none';
                        }
                      }}
                    />
                    <span style={{
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                      background: setting.defaultChecked ? 'linear-gradient(135deg, var(--accent-burgundy), var(--accent-gold))' : 'rgba(255,255,255,0.08)',
                      borderRadius: '26px', transition: 'all 0.3s',
                      boxShadow: setting.defaultChecked ? '0 0 8px rgba(212,175,55,0.2)' : 'none'
                    }}>
                      <span style={{
                        position: 'absolute', height: '20px', width: '20px',
                        left: setting.defaultChecked ? '25px' : '3px', bottom: '3px',
                        background: 'var(--text-primary)', borderRadius: '50%', transition: 'all 0.3s'
                      }}></span>
                    </span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Venue Bookings Tab */}
        {activeTab === 'venue-bookings' && (
          <div className="velvet-panel" style={{ padding: '24px', overflow: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <PartyPopper size={20} color="var(--accent-gold)" /> Private Hire Bookings
              </h3>
              <div style={{ display: 'flex', gap: '12px' }}>
                <span style={{ padding: '5px 14px', borderRadius: '20px', background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)', fontSize: '0.82rem', color: 'var(--accent-gold)' }}>
                  {venueBookings.length} bookings
                </span>
                <span style={{ padding: '5px 14px', borderRadius: '20px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', fontSize: '0.82rem', color: '#10b981' }}>
                  ₹{venueBookings.reduce((s, b) => s + (b.amount || 0), 0).toLocaleString('en-IN')} revenue
                </span>
              </div>
            </div>
            {venueBookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                <PartyPopper size={40} style={{ opacity: 0.2, marginBottom: '12px' }} />
                <div>No private hire bookings yet.</div>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                    {['Booking ID', 'User', 'Venue', 'Purpose', 'Date', 'Slot', 'Guests', 'Amount', 'Status'].map(h => (
                      <th key={h} style={{ padding: '11px 12px', textAlign: 'left', color: 'var(--text-tertiary)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1.5px', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {venueBookings.map((b, i) => (
                    <tr key={b.id || i} style={{ borderBottom: '1px solid var(--border-glass)', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(212,175,55,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--accent-gold)' }}>{b.id}</td>
                      <td style={{ padding: '12px', fontWeight: '600', fontSize: '0.88rem' }}>{b.username}</td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{b.venueName}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>{b.city}</div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', border: '1px solid rgba(139,92,246,0.2)' }}>
                          {b.purpose}
                        </span>
                      </td>
                      <td style={{ padding: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {new Date(b.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td style={{ padding: '12px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{b.timeSlot} · {b.hours}h</td>
                      <td style={{ padding: '12px', fontSize: '0.85rem' }}>{b.guestCount}</td>
                      <td style={{ padding: '12px', fontWeight: '700', color: 'var(--accent-gold)' }}>₹{b.amount?.toLocaleString('en-IN')}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '3px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '600',
                          background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)'
                        }}>confirmed</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Venue Modal */}
      {showVenueModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 200 }} onClick={() => setShowVenueModal(false)}>
          <div className="velvet-panel" style={{ width: '500px', maxHeight: '80vh', padding: '32px', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: '1.3rem' }}>
                {editingVenue ? 'Edit Venue' : 'Add New Venue'}
              </h3>
              <button onClick={() => setShowVenueModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[{ key: 'name', label: 'Venue Name', ph: 'PVR Cinemas' }, { key: 'address', label: 'Address', ph: 'Street address' }, { key: 'city', label: 'City', ph: 'Mumbai' }, { key: 'state', label: 'State', ph: 'Maharashtra' }, { key: 'phone', label: 'Phone', ph: '+91 ...' }, { key: 'email', label: 'Email', ph: 'info@venue.com' }, { key: 'image', label: 'Image URL', ph: 'https://...' }].map(f => (
                <div key={f.key}>
                  <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-secondary)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '1px' }}>{f.label}</label>
                  <input value={venueForm[f.key]} onChange={e => setVenueForm({ ...venueForm, [f.key]: e.target.value })} placeholder={f.ph}
                    style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '0.9rem', outline: 'none', fontFamily: "'Inter', sans-serif" }} />
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-secondary)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Type</label>
                  <select value={venueForm.type} onChange={e => setVenueForm({ ...venueForm, type: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '0.9rem', outline: 'none' }}>
                    <option value="cinema">Cinema</option>
                    <option value="theater">Theater</option>
                    <option value="auditorium">Auditorium</option>
                    <option value="stadium">Stadium</option>
                    <option value="open-air">Open Air</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-secondary)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Capacity</label>
                  <input type="number" value={venueForm.capacity} onChange={e => setVenueForm({ ...venueForm, capacity: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '0.9rem', outline: 'none' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', color: 'var(--text-secondary)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Description</label>
                <textarea value={venueForm.description} onChange={e => setVenueForm({ ...venueForm, description: e.target.value })} rows={3}
                  style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '0.9rem', outline: 'none', fontFamily: "'Inter', sans-serif", resize: 'vertical' }} />
              </div>
              <button onClick={handleVenueSubmit} className="btn-primary" style={{ padding: '12px', fontSize: '0.95rem', marginTop: '8px' }}>
                {editingVenue ? 'Update Venue' : 'Create Venue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
