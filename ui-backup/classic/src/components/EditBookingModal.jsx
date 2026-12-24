import { useState } from 'react';
import { BOOKING_CATEGORIES, BOOKING_STATUSES } from '../api/client';

function toDateInputValue(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function EditBookingModal({ booking, onClose, onSave }) {
  const [title, setTitle] = useState(booking.title);
  const [category, setCategory] = useState(booking.category);
  const [playersCount, setPlayersCount] = useState(String(booking.playersCount));
  const [date, setDate] = useState(toDateInputValue(booking.date));
  const [status, setStatus] = useState(booking.status);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const currentIndex = BOOKING_STATUSES.indexOf(booking.status);
  const statusOptions =
    currentIndex === -1 ? BOOKING_STATUSES : BOOKING_STATUSES.slice(currentIndex);
  const canAdvance = statusOptions.length > 1;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const count = Number(playersCount);
    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (!Number.isInteger(count) || count < 2 || count > 40) {
      setError('Players count must be a whole number between 2 and 40.');
      return;
    }
    if (!date) {
      setError('Booking date is required.');
      return;
    }

    setSaving(true);
    try {
      await onSave(booking.id, {
        title: title.trim(),
        category,
        playersCount: count,
        date,
        status,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update booking.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Booking">
      <div className="modal-card">
        <div className="modal-header">
          <h2>Edit Booking</h2>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <div className="alert-banner alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label" htmlFor="edit-title">
              Match / Event Title
            </label>
            <input
              id="edit-title"
              className="field-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="two-col-fields">
            <div className="field-group">
              <label className="field-label" htmlFor="edit-category">
                Sport Ground
              </label>
              <select
                id="edit-category"
                className="field-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {BOOKING_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="edit-players">
                Players Count
              </label>
              <input
                id="edit-players"
                type="number"
                min={2}
                max={40}
                step={1}
                className="field-input mono"
                value={playersCount}
                onChange={(e) => setPlayersCount(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="two-col-fields">
            <div className="field-group">
              <label className="field-label" htmlFor="edit-date">
                Booking Date
              </label>
              <input
                id="edit-date"
                type="date"
                className="field-input mono"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="edit-status">
                Status
                <span className="field-hint">Strict order</span>
              </label>
              <select
                id="edit-status"
                className="field-input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={!canAdvance}
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
