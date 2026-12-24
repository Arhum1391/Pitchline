import { SportIcon } from './SportIcon';
import { useCountUp } from '../hooks/useCountUp';

function ScoreCell({ item, maxCount, isSelected, onClick, index }) {
  const count = useCountUp(item.notCompletedCount, 1000 + index * 120);
  const players = useCountUp(item.totalPlayers, 1200 + index * 120);
  const fillPct = item.notCompletedCount > 0
    ? Math.max(10, Math.round((item.notCompletedCount / maxCount) * 100))
    : 0;

  return (
    <button
      type="button"
      className={`queue-cell reveal ${isSelected ? 'active' : ''}`}
      style={{ animationDelay: `${120 + index * 70}ms` }}
      onClick={onClick}
    >
      <div className="queue-cell-top">
        <span className="queue-sport">{item.category}</span>
        <span className="queue-cell-icon">
          <SportIcon category={item.category} size={16} />
        </span>
      </div>

      <div className="queue-count-row">
        <span className="queue-count">{String(count).padStart(2, '0')}</span>
        <span className="queue-players">
          <b>{players}</b>
          players
        </span>
      </div>

      <div className="queue-bar-track">
        <div className="queue-bar-fill" style={{ width: `${fillPct}%` }} />
      </div>
    </button>
  );
}

export default function CategoryQueueBar({
  stats,
  totalNotCompleted,
  selectedCategory,
  onSelectCategory,
}) {
  const maxCount = Math.max(1, ...stats.map((s) => s.notCompletedCount));
  const total = useCountUp(totalNotCompleted, 1200);

  return (
    <section className="panel queue-strip reveal" style={{ animationDelay: '80ms' }} aria-label="Active bookings by sport category">
      <div className="queue-header">
        <div className="queue-title-wrap">
          <span className="queue-total">{String(total).padStart(2, '0')}</span>
          <div>
            <h2 className="queue-title">Open Bookings by Sport</h2>
            <div className="queue-caption">Not yet completed · Tap a sport to filter</div>
          </div>
        </div>
        {selectedCategory !== 'All' && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onSelectCategory('All')}>
            Clear sport filter ×
          </button>
        )}
      </div>

      <div className="queue-grid">
        {stats.map((item, index) => {
          const isSelected = selectedCategory === item.category;
          return (
            <ScoreCell
              key={item.category}
              item={item}
              index={index}
              maxCount={maxCount}
              isSelected={isSelected}
              onClick={() => onSelectCategory(isSelected ? 'All' : item.category)}
            />
          );
        })}
      </div>
    </section>
  );
}
