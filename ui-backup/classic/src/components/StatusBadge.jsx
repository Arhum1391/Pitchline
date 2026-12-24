import { BOOKING_STATUSES } from '../api/client';

export default function StatusBadge({ status, showPipeline = false }) {
  const stepIndex = BOOKING_STATUSES.indexOf(status);
  const className = `status-pill status-${status.toLowerCase()}`;

  return (
    <div className="status-cell">
      <span className={className}>
        <span className="status-dot" />
        {status}
      </span>
      {showPipeline && (
        <div
          className="pipeline-dots"
          title={`Step ${stepIndex + 1} of ${BOOKING_STATUSES.length}: ${BOOKING_STATUSES.join(' → ')}`}
        >
          {BOOKING_STATUSES.map((s, idx) => (
            <span
              key={s}
              className={`pipeline-seg ${idx <= stepIndex ? 'done' : ''}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
