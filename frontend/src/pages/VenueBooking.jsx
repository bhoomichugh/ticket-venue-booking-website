import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft, MapPin, Users, Clock, Calendar, CheckCircle2,
  PartyPopper, Briefcase, Heart, Cake, Star, Music2,
  ChevronRight, Building2, IndianRupee, Phone, Mail
} from 'lucide-react';
import TicketQRCode from '../components/TicketQRCode';

const PURPOSE_OPTIONS = [
  { id: 'Birthday Party',     icon: <Cake size={20} />,       color: '#f59e0b', desc: 'Celebrate in style with your loved ones' },
  { id: 'Wedding',            icon: <Heart size={20} />,      color: '#ec4899', desc: 'Your perfect wedding venue awaits' },
  { id: 'Corporate Event',    icon: <Briefcase size={20} />,  color: '#3b82f6', desc: 'Professional space for business gatherings' },
  { id: 'Anniversary',        icon: <Star size={20} />,       color: '#d4af37', desc: 'Mark a milestone worth celebrating' },
  { id: 'Concert / Recital',  icon: <Music2 size={20} />,     color: '#8b5cf6', desc: 'Host your private musical evening' },
  { id: 'Party',              icon: <PartyPopper size={20} />,color: '#10b981', desc: 'Throw the party everyone talks about' },
];

const TIME_SLOTS = [
  { id: 'Morning',   label: 'Morning',   range: '7:00 AM – 12:00 PM', hours: 5,  multiplier: 0.85 },
  { id: 'Afternoon', label: 'Afternoon', range: '12:00 PM – 5:00 PM', hours: 5,  multiplier: 0.9 },
  { id: 'Evening',   label: 'Evening',   range: '5:00 PM – 11:00 PM', hours: 6,  multiplier: 1.0 },
  { id: 'Full Day',  label: 'Full Day',  range: '7:00 AM – 11:00 PM', hours: 16, multiplier: 0.75 },
];

const TYPE_LABELS = {
  banquet: 'Banquet Hall', rooftop: 'Rooftop', party_lawn: 'Party Lawn',
  conference: 'Conference Center', cinema: 'Cinema', theater: 'Theater',
  auditorium: 'Auditorium',
};

export default function VenueBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [venue, setVenue]         = useState(null);
  const [loading, setLoading]     = useState(true);
  const [step, setStep]           = useState(1); // 1=Purpose, 2=Details, 3=Confirm, 4=Success
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState('');
  const [booking, setBooking]     = useState(null);

  const [form, setForm] = useState({
    purpose:    'Birthday Party',
    date:       '',
    timeSlot:   'Evening',
    guestCount: 50,
    notes:      '',
  });

  useEffect(() => {
    fetch(`http://localhost:5000/api/venues/${id}`)
      .then(r => r.json())
      .then(data => { setVenue(data); setLoading(false); })
      .catch(() => { setError('Failed to load venue.'); setLoading(false); });
  }, [id]);

  const selectedSlot    = TIME_SLOTS.find(t => t.id === form.timeSlot) || TIME_SLOTS[2];
  const pricePerHour    = venue?.pricePerHour || 0;
  const totalAmount     = Math.round(pricePerHour * selectedSlot.hours * selectedSlot.multiplier);
  const gstAmount       = Math.round(totalAmount * 0.18);
  const grandTotal      = totalAmount + gstAmount;

  const today = new Date().toISOString().slice(0, 10);

  const handleSubmit = async () => {
    if (!form.date) { setError('Please select a date.'); return; }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/venue-bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId:     user.id,
          venueId:    id,
          purpose:    form.purpose,
          guestCount: form.guestCount,
          date:       form.date,
          timeSlot:   form.timeSlot,
          hours:      selectedSlot.hours,
          amount:     grandTotal,
          notes:      form.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Booking failed.');
      setBooking(data.booking);
      setStep(4);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="container" style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
      <div style={{ fontSize: '1.5rem', fontFamily: "'Playfair Display', serif" }}>Preparing your booking...</div>
    </div>
  );

  if (!venue || !venue.bookable) return (
    <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
      <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🚫</div>
      <div style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>This venue is not available for private hire.</div>
      <button onClick={() => navigate(-1)} className="btn-primary" style={{ marginTop: '24px', padding: '10px 28px' }}>← Go Back</button>
    </div>
  );

  // ── Step 4: Success ──────────────────────────────────────────────────────────
  if (step === 4 && booking) return (
    <div className="container" style={{ maxWidth: '620px', margin: '0 auto' }}>
      <div className="velvet-panel" style={{ padding: '50px', textAlign: 'center' }}>
        <div style={{
          width: '90px', height: '90px', borderRadius: '50%', margin: '0 auto 24px',
          background: 'linear-gradient(135deg, var(--accent-gold), var(--accent-saffron))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 40px rgba(212,175,55,0.3)',
          animation: 'pulse 2s infinite',
        }}>
          <CheckCircle2 size={44} color="#0e0608" />
        </div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '2rem', margin: '0 0 10px', color: 'var(--accent-gold)' }}>
          Booking Confirmed!
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', fontSize: '0.95rem' }}>
          Your venue is reserved. Get ready for an unforgettable event!
        </p>

        <div style={{ background: 'rgba(212,175,55,0.05)', border: '1px solid var(--border-glass)', borderRadius: '14px', padding: '24px', textAlign: 'left', marginBottom: '28px' }}>
          <div style={{ display: 'flex', gap: '22px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 310px', minWidth: 0 }}>
          {[
            ['Booking ID',  booking.id],
            ['Venue',       booking.venueName || venue.name],
            ['Purpose',     booking.purpose],
            ['Date',        new Date(booking.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })],
            ['Time Slot',   `${booking.timeSlot} (${selectedSlot.range})`],
            ['Guests',      `${booking.guestCount} guests`],
            ['Total Paid',  `₹${booking.amount.toLocaleString('en-IN')} (incl. GST)`],
            ['Status',      '✅ Confirmed'],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', padding: '9px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ color: 'var(--text-tertiary)', fontSize: '0.83rem', minWidth: '110px' }}>{label}</span>
              <span style={{ color: label === 'Booking ID' ? 'var(--accent-gold)' : 'var(--text-primary)', fontSize: '0.88rem', fontWeight: label === 'Booking ID' ? '700' : '400', textAlign: 'right', overflowWrap: 'anywhere' }}>{value}</span>
            </div>
          ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', margin: '0 auto' }}>
              <TicketQRCode bookingId={booking.id} label="Venue booking QR" size={128} />
              <span style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)', textAlign: 'center' }}>
                Scan at check-in
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button onClick={() => navigate('/profile')} className="btn-primary" style={{ padding: '11px 28px' }}>
            My Bookings
          </button>
          <button onClick={() => navigate('/venues')} style={{
            padding: '11px 28px', background: 'transparent', border: '1px solid var(--border-glass)',
            borderRadius: '8px', color: 'var(--text-secondary)', cursor: 'pointer',
            fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', transition: 'all 0.3s'
          }}>
            Browse More Venues
          </button>
        </div>

        {booking.notes && (
          <p style={{ marginTop: '20px', fontSize: '0.8rem', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
            📝 Special notes: "{booking.notes}"
          </p>
        )}
      </div>
    </div>
  );

  // ── Main Booking Flow ────────────────────────────────────────────────────────
  return (
    <div className="container" style={{ maxWidth: '1100px' }}>

      {/* Header */}
      <button onClick={() => step > 1 ? setStep(s => s - 1) : navigate(`/venue/${id}`)} style={{
        background: 'transparent', border: 'none', color: 'var(--text-secondary)',
        cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center',
        gap: '8px', marginBottom: '20px', fontFamily: 'Inter, sans-serif',
        transition: 'color 0.3s',
      }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-gold)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
      >
        <ArrowLeft size={18} /> {step > 1 ? 'Back' : 'Back to Venue'}
      </button>

      {/* Progress Steps */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '32px' }}>
        {['Choose Purpose', 'Event Details', 'Confirm Booking'].map((label, i) => {
          const s = i + 1;
          const active = step === s, done = step > s;
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: s < 3 ? '1' : undefined }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: done ? 'linear-gradient(135deg, var(--accent-gold), var(--accent-saffron))'
                    : active ? 'linear-gradient(135deg, var(--accent-maroon), var(--accent-velvet))'
                      : 'rgba(255,255,255,0.05)',
                  border: active ? '2px solid var(--accent-gold)' : done ? 'none' : '1px solid var(--border-glass)',
                  fontSize: '0.8rem', fontWeight: '700', color: done ? '#0e0608' : active ? 'var(--accent-gold)' : 'var(--text-tertiary)',
                  transition: 'all 0.4s',
                }}>
                  {done ? '✓' : s}
                </div>
                <span style={{ fontSize: '0.82rem', color: active ? 'var(--accent-gold)' : done ? 'var(--text-secondary)' : 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>
                  {label}
                </span>
              </div>
              {s < 3 && <div style={{ flex: 1, height: '1px', background: done ? 'var(--accent-gold)' : 'var(--border-glass)', transition: 'background 0.4s' }} />}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px', alignItems: 'start' }}>

        {/* Main Content */}
        <div>

          {/* Step 1: Purpose */}
          {step === 1 && (
            <div className="velvet-panel" style={{ padding: '32px' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem', margin: '0 0 8px' }}>
                What's the <span className="text-gradient">Occasion?</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '0.92rem' }}>
                Choose the purpose of your event booking.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                {PURPOSE_OPTIONS.map(opt => {
                  const selected = form.purpose === opt.id;
                  return (
                    <div key={opt.id}
                      onClick={() => setForm(f => ({ ...f, purpose: opt.id }))}
                      style={{
                        padding: '18px', borderRadius: '12px', cursor: 'pointer',
                        border: selected ? `1.5px solid ${opt.color}` : '1px solid var(--border-glass)',
                        background: selected ? `${opt.color}10` : 'rgba(255,255,255,0.02)',
                        transition: 'all 0.25s', display: 'flex', alignItems: 'center', gap: '14px',
                        boxShadow: selected ? `0 0 18px ${opt.color}22` : 'none',
                      }}
                    >
                      <div style={{ color: opt.color, flexShrink: 0 }}>{opt.icon}</div>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '0.92rem', color: selected ? opt.color : 'var(--text-primary)' }}>{opt.id}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>{opt.desc}</div>
                      </div>
                      {selected && <CheckCircle2 size={16} color={opt.color} style={{ marginLeft: 'auto', flexShrink: 0 }} />}
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => setStep(2)}
                className="btn-primary"
                style={{ marginTop: '28px', width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                Continue <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="velvet-panel" style={{ padding: '32px' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem', margin: '0 0 8px' }}>
                Event <span className="text-gradient">Details</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '0.92rem' }}>
                Tell us when and how many guests you're expecting.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>

                {/* Date */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    <Calendar size={16} color="var(--accent-gold)" /> Event Date
                  </label>
                  <input
                    type="date" min={today}
                    value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    style={{
                      width: '100%', padding: '12px 16px', borderRadius: '10px',
                      background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-glass)',
                      color: 'var(--text-primary)', fontSize: '0.95rem', outline: 'none',
                      fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
                      transition: 'border-color 0.3s', colorScheme: 'dark',
                    }}
                    onFocus={e => e.target.style.borderColor = 'var(--accent-gold)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border-glass)'}
                  />
                </div>

                {/* Time Slot */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    <Clock size={16} color="var(--accent-gold)" /> Time Slot
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {TIME_SLOTS.map(slot => {
                      const selected = form.timeSlot === slot.id;
                      return (
                        <div key={slot.id}
                          onClick={() => setForm(f => ({ ...f, timeSlot: slot.id }))}
                          style={{
                            padding: '14px 16px', borderRadius: '10px', cursor: 'pointer',
                            border: selected ? '1.5px solid var(--accent-gold)' : '1px solid var(--border-glass)',
                            background: selected ? 'rgba(212,175,55,0.08)' : 'rgba(255,255,255,0.02)',
                            transition: 'all 0.25s',
                          }}
                        >
                          <div style={{ fontWeight: '600', fontSize: '0.88rem', color: selected ? 'var(--accent-gold)' : 'var(--text-primary)' }}>
                            {slot.label}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>{slot.range}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--accent-saffron)', marginTop: '4px' }}>
                            {slot.hours} hrs · {slot.multiplier < 1 ? `${Math.round((1 - slot.multiplier) * 100)}% off` : 'Standard rate'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Guest Count */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Users size={16} color="var(--accent-gold)" /> Guests Expected</span>
                    <span style={{ color: 'var(--accent-gold)', fontWeight: '800', fontSize: '1rem' }}>{form.guestCount}</span>
                  </label>
                  <input
                    type="range" min={10} max={venue.capacity} step={10}
                    value={form.guestCount}
                    onChange={e => setForm(f => ({ ...f, guestCount: parseInt(e.target.value) }))}
                    style={{ width: '100%', accentColor: 'var(--accent-gold)', cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    <span>10 guests</span><span>Max {venue.capacity}</span>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label style={{ display: 'block', marginBottom: '10px', fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    Special Requests <span style={{ color: 'var(--text-tertiary)', fontWeight: '400' }}>(optional)</span>
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="e.g. Floral arrangements, specific AV setup, dietary preferences..."
                    rows={3}
                    style={{
                      width: '100%', padding: '12px 16px', borderRadius: '10px', resize: 'vertical',
                      background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-glass)',
                      color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                      fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
                      transition: 'border-color 0.3s',
                    }}
                    onFocus={e => e.target.style.borderColor = 'var(--accent-gold)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border-glass)'}
                  />
                </div>
              </div>

              {error && <div style={{ color: 'var(--accent-crimson)', fontSize: '0.85rem', marginTop: '14px', padding: '10px 14px', background: 'rgba(160,48,63,0.08)', borderRadius: '8px' }}>{error}</div>}

              <button
                onClick={() => { if (!form.date) { setError('Please select a date.'); return; } setError(''); setStep(3); }}
                className="btn-primary"
                style={{ marginTop: '28px', width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                Review Booking <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <div className="velvet-panel" style={{ padding: '32px' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem', margin: '0 0 8px' }}>
                Confirm <span className="text-gradient">Booking</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '0.92rem' }}>
                Review your booking details before confirming.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                {[
                  ['Venue',       venue.name],
                  ['Occasion',    form.purpose],
                  ['Date',        form.date ? new Date(form.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '-'],
                  ['Time Slot',   `${selectedSlot.label} · ${selectedSlot.range}`],
                  ['Duration',    `${selectedSlot.hours} hours`],
                  ['Guests',      `${form.guestCount} people`],
                  ...(form.notes ? [['Special Notes', form.notes]] : []),
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '13px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: 'var(--text-tertiary)', fontSize: '0.84rem', minWidth: '120px' }}>{label}</span>
                    <span style={{ color: 'var(--text-primary)', fontSize: '0.88rem', textAlign: 'right', maxWidth: '320px' }}>{value}</span>
                  </div>
                ))}

                {/* Price breakdown */}
                <div style={{ marginTop: '20px', padding: '20px', background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.15)', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.84rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>₹{pricePerHour.toLocaleString()} × {selectedSlot.hours} hrs{selectedSlot.multiplier < 1 ? ` (${Math.round((1 - selectedSlot.multiplier) * 100)}% off)` : ''}</span>
                    <span style={{ color: 'var(--text-primary)' }}>₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', fontSize: '0.84rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>GST (18%)</span>
                    <span style={{ color: 'var(--text-primary)' }}>₹{gstAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="gold-divider" style={{ margin: '0 0 14px' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--text-primary)' }}>Total Amount</span>
                    <span style={{ fontWeight: '800', fontSize: '1.5rem', color: 'var(--accent-gold)', fontFamily: "'Playfair Display', serif" }}>
                      ₹{grandTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {error && <div style={{ color: 'var(--accent-crimson)', fontSize: '0.85rem', marginTop: '14px', padding: '10px 14px', background: 'rgba(160,48,63,0.08)', borderRadius: '8px' }}>{error}</div>}

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-primary"
                style={{ marginTop: '28px', width: '100%', padding: '16px', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: submitting ? 0.7 : 1 }}
              >
                {submitting ? 'Confirming...' : <>Confirm & Pay ₹{grandTotal.toLocaleString('en-IN')} <ChevronRight size={18} /></>}
              </button>

              <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '12px' }}>
                🔒 Secure booking · Free cancellation within 24 hours
              </p>
            </div>
          )}
        </div>

        {/* Sidebar: Venue Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'sticky', top: '100px' }}>
          <div className="velvet-panel" style={{ padding: '0', overflow: 'hidden' }}>
            <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
              <img src={venue.image} alt={venue.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=500&q=80'; }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.7))' }} />
              <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'linear-gradient(135deg, var(--accent-saffron), var(--accent-gold))', color: '#0e0608', padding: '3px 10px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase' }}>
                {TYPE_LABELS[venue.type] || venue.type}
              </div>
            </div>
            <div style={{ padding: '18px' }}>
              <h3 style={{ margin: '0 0 6px', fontFamily: "'Playfair Display', serif", fontSize: '1.05rem' }}>{venue.name}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <MapPin size={12} /> {venue.address}, {venue.city}
                </span>
                <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Users size={12} /> Capacity: {venue.capacity} guests
                </span>
                {venue.phone && <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Phone size={12} /> {venue.phone}
                </span>}
                {venue.email && <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Mail size={12} /> {venue.email}
                </span>}
              </div>
            </div>
          </div>

          {/* Live Price Preview */}
          <div className="velvet-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <IndianRupee size={16} color="var(--accent-gold)" />
              <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>Pricing</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Base rate</div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--accent-gold)', fontFamily: "'Playfair Display', serif", marginBottom: '4px' }}>
              ₹{pricePerHour.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginBottom: '16px' }}>per hour</div>
            <div className="gold-divider" style={{ margin: '0 0 14px' }} />
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Selected: {selectedSlot.label}</div>
            <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--accent-saffron)', fontFamily: "'Playfair Display', serif" }}>
              ≈ ₹{grandTotal.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>incl. GST {selectedSlot.multiplier < 1 && `· ${Math.round((1 - selectedSlot.multiplier) * 100)}% off`}</div>

            {/* Amenities */}
            {venue.amenities?.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <div className="gold-divider" style={{ margin: '0 0 12px' }} />
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: '600' }}>Included</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {venue.amenities.slice(0, 6).map((a, i) => (
                    <span key={i} style={{ padding: '2px 8px', background: 'rgba(212,175,55,0.06)', border: '1px solid var(--border-glass)', borderRadius: '4px', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
