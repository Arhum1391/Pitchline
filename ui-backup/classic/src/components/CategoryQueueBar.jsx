import { SportIcon } from './SportIcon';

export default function CategoryQueueBar({
  stats,
  totalNotCompleted,
  selectedCategory,
  onSelectCategory,
}) {
  const maxCount = Math.max(1, ...stats.map((s) => s.notCompletedCount));

  return (
    <section className="panel queue-strip" aria-label="Active bookings by sport category">
      <div className="queue-header">
        <h2 className="queue-title">Open Bookings by Sport (Not Yet Completed)</h2>
        <span className="queue-caption">
          {totalNotCompleted} active {totalNotCompleted === 1 ? 'reservation' : 'reservations'} · Click a sport to filter
        </span>
      </div>

      <div className="queue-grid">
        {stats.map((item) => {
          const isSelected = selectedCategory === item.category;
          const fillPct = item.notCompletedCount > 0
            ? Math.max(12, Math.round((item.notCompletedCount / maxCount) * 100))
            : 0;

          return (
            <button
              key={item.category}
              type="button"
              className={`queue-cell ${isSelected ? 'active' : ''}`}
              onClick={() =>
                onSelectCategory(isSelected ? 'All' : item.category)
              }
            >
              <div className="queue-cell-top">
                <span className="queue-sport">{item.category}</span>
                <SportIcon category={item.category} size={15} />
              </div>

              <div className="queue-count-row">
                <span className="queue-count">{item.notCompletedCount}</span>
                <span className="queue-players">{item.totalPlayers} players</span>
              </div>

              <div className="queue-bar-track">
                <div className="queue-bar-fill" style={{ width: `${fillPct}%` }} />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
