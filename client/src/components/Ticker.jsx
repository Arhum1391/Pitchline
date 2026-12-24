import { SportIcon } from './SportIcon';

const STATUS_COLOR = {
  Pending: 'var(--st-pending)',
  Verified: 'var(--st-verified)',
  Confirmed: 'var(--st-confirmed)',
  Completed: 'var(--st-completed)',
};

function formatShort(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase();
}

export default function Ticker({ bookings }) {
  if (!bookings || bookings.length === 0) return null;

  const items = bookings.slice(0, 14);
  const loop = [...items, ...items];

  return (
    <div className="ticker" aria-label="Live booking feed">
      <div className="ticker-track">
        {loop.map((b, idx) => (
          <span className="ticker-item" key={`${b.id}-${idx}`}>
            <span style={{ color: 'var(--volt)', display: 'inline-flex' }}>
              <SportIcon category={b.category} size={13} />
            </span>
            <strong>{b.title}</strong>
            <span className="ticker-sep">/</span>
            <span>{formatShort(b.date)}</span>
            <span className="ticker-sep">/</span>
            <span>{b.playersCount} PLAYERS</span>
            <span className="ticker-status" style={{ color: STATUS_COLOR[b.status] }}>
              ● {b.status}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
