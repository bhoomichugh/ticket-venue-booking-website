import { QRCodeSVG } from 'qrcode.react';

export default function TicketQRCode({ bookingId, label = 'Ticket QR', size = 108, compact = false }) {
  if (!bookingId) return null;

  return (
    <div
      aria-label={`${label} for booking ${bookingId}`}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: compact ? '6px' : '10px',
        padding: compact ? '8px' : '12px',
        borderRadius: '10px',
        background: '#fff',
        color: '#16110f',
        border: '1px solid rgba(212,175,55,0.45)',
        boxShadow: compact ? 'none' : '0 14px 30px rgba(0,0,0,0.22)',
        flexShrink: 0,
      }}
    >
      <QRCodeSVG
        value={String(bookingId)}
        size={size}
        level="H"
        includeMargin
        bgColor="#ffffff"
        fgColor="#111111"
      />
      <span
        style={{
          maxWidth: `${size + 18}px`,
          fontSize: compact ? '0.62rem' : '0.72rem',
          fontWeight: 800,
          letterSpacing: '0',
          lineHeight: 1.2,
          textAlign: 'center',
          overflowWrap: 'anywhere',
        }}
      >
        {bookingId}
      </span>
    </div>
  );
}
