import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, Info, ArrowLeft, Clock, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import TicketQRCode from '../components/TicketQRCode';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookingStatus, setBookingStatus] = useState(null);
  const [bookingMsg, setBookingMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => { fetchEventData(); }, [id]);

  const fetchEventData = async () => {
    try {
      const evRes = await fetch('http://localhost:5000/api/events');
      const events = await evRes.json();
      const currentEvent = events.find(e => e.id === parseInt(id));
      setEvent(currentEvent);
      if (currentEvent) {
        const predRes = await fetch(`http://localhost:5000/api/events/${id}/price-prediction`);
        const predData = await predRes.json();
        setPrediction(predData.prediction);
        const seatRes = await fetch(`http://localhost:5000/api/events/${id}/seats`);
        const seatData = await seatRes.json();
        setSeats(seatData.seats);
      }
    } catch (error) {
      console.error("Failed to fetch event details", error);
    }
  };

  const handleBooking = async () => {
    if (!selectedSeats.length || !prediction) return;
    setIsBooking(true);
    setBookingStatus(null);
    setConfirmedBooking(null);
    try {
      const res = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          eventId: parseInt(id),
          seats: selectedSeats.map(s => s.id),
          amount: selectedSeats.length * prediction.current,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Booking failed');
      setBookingStatus('success');
      setBookingMsg(`Booking confirmed! Ticket ID: ${data.booking.id}`);
      setConfirmedBooking(data.booking);
      setSeats(prev => prev.map(s =>
        selectedSeats.find(sel => sel.id === s.id) ? { ...s, status: 'booked' } : s
      ));
      setSelectedSeats([]);
    } catch (err) {
      setBookingStatus('error');
      setBookingMsg(err.message);
    } finally {
      setIsBooking(false);
    }
  };

  const handleSeatClick = (seat) => {
    if (seat.status === 'booked') return;
    if (selectedSeats.find(s => s.id === seat.id)) {
      setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const getHeatColor = (heat) => {
    // Theater warm tones: gold → crimson based on demand
    if (heat > 0.75) return 'rgba(160, 48, 63, 0.85)';   // Crimson - hot
    if (heat > 0.5) return 'rgba(180, 100, 50, 0.8)';     // Amber
    if (heat > 0.25) return 'rgba(140, 120, 60, 0.7)';    // Warm gold
    return 'rgba(80, 70, 50, 0.6)';                        // Muted
  };

  if (!event) return (
    <div className="container" style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
      <div style={{ fontSize: '1.5rem', fontFamily: "'Playfair Display', serif" }}>Raising the curtain...</div>
    </div>
  );

  return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

      {/* Event Header */}
      <div className="velvet-panel" style={{ padding: '40px', position: 'relative', overflow: 'hidden' }}>
        {/* Spotlight glow */}
        <div style={{ position: 'absolute', top: '-60px', right: '-40px', width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(212,175,55,0.1), transparent 60%)', pointerEvents: 'none' }}></div>

        <button onClick={() => navigate(-1)} style={{
          background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer',
          marginBottom: '20px', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px',
          fontFamily: "'Inter', sans-serif"
        }}>
          <ArrowLeft size={18} /> Back to Lobby
        </button>

        <h1 style={{ fontSize: '2.8rem', margin: '0 0 12px 0', fontFamily: "'Playfair Display', serif", lineHeight: 1.2 }}>
          {event.title}
        </h1>
        <div style={{ display: 'flex', gap: '18px', color: 'var(--text-secondary)', fontSize: '0.92rem', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={16} color="var(--accent-gold)" /> {new Date(event.date).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={16} color="var(--accent-gold)" /> {event.venue || event.category}
          </span>
          {event.language && <span style={{ background: 'rgba(212,175,55,0.08)', padding: '2px 10px', borderRadius: '4px', color: 'var(--accent-gold)', fontSize: '0.82rem' }}>{event.language}</span>}
        </div>
        <div className="gold-divider" style={{ margin: '20px 0 0' }}></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '28px' }}>

        {/* Left - Price & Booking Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Price Prediction */}
          <div className="velvet-panel" style={{ padding: '28px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '0 0 20px', fontFamily: "'Playfair Display', serif", fontSize: '1.2rem' }}>
              <Info size={20} color="var(--accent-gold)" /> Price Intelligence
            </h3>
            {prediction && (
              <>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '18px' }}>
                  <span style={{ fontSize: '2.8rem', fontWeight: '800', color: 'var(--accent-gold)' }}>
                    ₹{prediction.current}
                  </span>
                  <span style={{ color: 'var(--text-tertiary)' }}>/ seat</span>
                </div>
                <div style={{
                  padding: '14px 16px', borderRadius: '10px',
                  background: prediction.trend === 'up' ? 'rgba(160,48,63,0.1)' : 'rgba(212,175,55,0.08)',
                  borderLeft: `3px solid ${prediction.trend === 'up' ? 'var(--accent-crimson)' : 'var(--accent-gold)'}`
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    {prediction.trend === 'up' ? <TrendingUp size={18} color="var(--accent-crimson)" /> : <TrendingDown size={18} color="var(--accent-gold)" />}
                    <span style={{ fontWeight: '700', color: prediction.trend === 'up' ? 'var(--accent-crimson)' : 'var(--accent-gold)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {prediction.trend}
                    </span>
                  </div>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.5 }}>{prediction.suggestion}</p>
                </div>
              </>
            )}
          </div>

          {/* Booking Summary - only if seats selected */}
          {bookingStatus && (
            <div style={{
              padding: '16px 18px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '14px',
              background: bookingStatus === 'success' ? 'rgba(80,180,80,0.08)' : 'rgba(160,48,63,0.1)',
              border: `1px solid ${bookingStatus === 'success' ? 'rgba(80,180,80,0.3)' : 'rgba(160,48,63,0.3)'}`,
              color: bookingStatus === 'success' ? '#4caf50' : 'var(--accent-crimson)',
              flexWrap: 'wrap',
            }}>
              {bookingStatus === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              <div style={{ flex: 1, minWidth: '180px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{bookingMsg}</span>
                {confirmedBooking && (
                  <div style={{ marginTop: '4px', fontSize: '0.76rem', color: 'var(--text-tertiary)' }}>
                    Scan this QR at entry to validate your ticket.
                  </div>
                )}
              </div>
              {confirmedBooking && (
                <TicketQRCode bookingId={confirmedBooking.id} label="Event ticket QR" size={96} compact />
              )}
            </div>
          )}

          {selectedSeats.length > 0 && prediction && (
            <div className="velvet-panel" style={{ padding: '28px' }}>
              <h3 style={{ margin: '0 0 16px', fontFamily: "'Playfair Display', serif", fontSize: '1.1rem' }}>
                Your Reservation
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                {selectedSeats.map(s => (
                  <span key={s.id} style={{
                    background: 'rgba(212,175,55,0.12)', padding: '5px 12px', borderRadius: '6px',
                    fontSize: '0.85rem', border: '1px solid var(--accent-gold)', color: 'var(--accent-gold)', fontWeight: '600'
                  }}>
                    {s.id}
                  </span>
                ))}
              </div>
              <div className="gold-divider"></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '15px 0' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Total</span>
                <span style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--accent-gold)' }}>
                  ₹{selectedSeats.length * prediction.current}
                </span>
              </div>
              <button
                className="btn-primary"
                onClick={handleBooking}
                disabled={isBooking}
                style={{ width: '100%', padding: '14px', fontSize: '1rem', opacity: isBooking ? 0.7 : 1 }}
              >
                {isBooking ? 'Processing...' : 'Confirm Reservation'}
              </button>
            </div>
          )}
        </div>

        {/* Right - Theater Seating Map */}
        <div className="velvet-panel" style={{ padding: '30px' }}>
          <h3 style={{ margin: '0 0 25px', fontFamily: "'Playfair Display', serif", fontSize: '1.2rem' }}>
            Select Your Seats
          </h3>

          {/* Stage indicator */}
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <div style={{
              width: '70%', margin: '0 auto', height: '40px',
              background: 'linear-gradient(180deg, rgba(212,175,55,0.2), rgba(139,26,26,0.1))',
              borderRadius: '60% 60% 0 0 / 100% 100% 0 0',
              border: '1px solid var(--border-glass)', borderBottom: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--accent-gold)', fontSize: '0.75rem', fontWeight: '600',
              letterSpacing: '4px', textTransform: 'uppercase'
            }}>
              STAGE
            </div>
            <div style={{
              width: '80%', margin: '0 auto', height: '2px',
              background: 'linear-gradient(90deg, transparent, var(--accent-gold), transparent)'
            }}></div>
          </div>

          {/* Seat Grid */}
          {seats.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
              {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].map((row) => (
                <div key={row} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{ width: '22px', color: 'var(--accent-gold)', fontWeight: '700', fontSize: '0.85rem', textAlign: 'center' }}>{row}</span>
                  {/* Left aisle gap for middle rows */}
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {seats.filter(s => s.row === row).map((seat) => {
                      const isSelected = selectedSeats.find(s => s.id === seat.id);
                      const isBooked = seat.status === 'booked';
                      return (
                        <button
                          key={seat.id}
                          onClick={() => handleSeatClick(seat)}
                          disabled={isBooked}
                          className="theater-seat"
                          style={{
                            background: isBooked
                              ? 'rgba(255,255,255,0.05)'
                              : isSelected
                                ? 'linear-gradient(135deg, var(--accent-gold), var(--accent-gold-light))'
                                : getHeatColor(seat.heat),
                            color: isSelected ? '#0d0a0b' : 'transparent',
                            boxShadow: isSelected ? '0 0 14px rgba(212,175,55,0.5)' : 'none',
                            transform: isSelected ? 'scale(1.1)' : 'scale(1)'
                          }}
                          title={`Seat ${seat.id} - ${isBooked ? 'Reserved' : 'Available'}`}
                        >
                          {isSelected && seat.id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontStyle: 'italic' }}>Preparing the house...</div>
          )}

          {/* Legend */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '25px', marginTop: '35px', color: 'var(--text-tertiary)', fontSize: '0.82rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '18px', height: '18px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}></div> Reserved
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '18px', height: '18px', background: 'linear-gradient(135deg, var(--accent-gold), var(--accent-gold-light))', borderRadius: '4px' }}></div> Selected
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '60px', height: '10px', background: 'linear-gradient(90deg, rgba(80,70,50,0.6), rgba(160,48,63,0.85))', borderRadius: '3px' }}></div> Demand
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
