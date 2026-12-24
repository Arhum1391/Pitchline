import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BOOKING_CATEGORIES,
  BOOKING_STATUSES,
  bookingsApi,
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import { SportIcon } from '../components/SportIcon';

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function NewBookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Cricket');
  const [playersCount, setPlayersCount] = useState('14');
  const [date, setDate] = useState(getTodayDateString());
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const passRef = useRef(null);

  function handlePassMove(e) {
    const el = passRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.transform = `perspective(900px) rotateY(${(px - 0.5) * 12}deg) rotateX(${(0.5 - py) * 10}deg)`;
    el.style.setProperty('--hx', `${px * 100}%`);
    el.style.setProperty('--hy', `${py * 100}%`);
  }

  function handlePassLeave() {
    const el = passRef.current;
    if (!el) return;
    el.style.transform = '';
  }

  function bumpPlayers(delta) {
    const current = Number(playersCount) || 0;
    const next = Math.min(40, Math.max(2, current + delta));
    setPlayersCount(String(next));
    if (errors.playersCount) setErrors((prev) => ({ ...prev, playersCount: '' }));
  }

  function validate() {
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter a match or session title.';
    } else if (title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    } else if (title.trim().length > 120) {
      nextErrors.title = 'Title cannot exceed 120 characters.';
    }

    if (!BOOKING_CATEGORIES.includes(category)) {
      nextErrors.category = 'Please choose a valid sport ground.';
    }

    const parsedPlayers = Number(playersCount);
    if (!playersCount || !Number.isInteger(parsedPlayers)) {
      nextErrors.playersCount = 'Enter a whole number of players.';
    } else if (parsedPlayers < 2 || parsedPlayers > 40) {
      nextErrors.playersCount = 'Players count must be between 2 and 40.';
    }

    if (!date) {
      nextErrors.date = 'Select a booking date.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      await bookingsApi.create({
        title: title.trim(),
        category,
        playersCount: Number(playersCount),
        date,
      });
      navigate('/bookings');
    } catch (err) {
      setServerError(err.message || 'Could not submit booking.');
    } finally {
      setSubmitting(false);
    }
  }

  const formattedPreviewDate = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Not selected';

  return (
    <main className="page-container">
      <div className="page-header reveal">
        <div>
          <div className="page-kicker">Reservation Form</div>
          <h1 className="page-title">
            Book a
            <span className="outline">Ground</span>
          </h1>
          <p className="page-subtitle">
            All new reservations begin at <strong>Pending</strong> and move sequentially through coordinator review.
          </p>
        </div>

        <Link to="/bookings" className="btn btn-secondary">
          ← Back to Schedule
        </Link>
      </div>

      {serverError && <div className="alert-banner alert-error">{serverError}</div>}

      <div className="booking-form-grid">
        <section className="panel form-panel reveal" style={{ animationDelay: '120ms' }}>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-step"><span className="form-step-num">01</span><span className="field-hint">The match</span></div>
            <div className="field-group">
              <label className="field-label" htmlFor="booking-title">
                Match or Session Title
                <span className="field-hint">3–120 characters</span>
              </label>
              <input
                id="booking-title"
                type="text"
                className={`field-input ${errors.title ? 'has-error' : ''}`}
                placeholder="e.g. Friday Inter-Section Cricket Match"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                }}
              />
              {errors.title && <div className="field-error">{errors.title}</div>}
            </div>

            <div className="form-step"><span className="form-step-num">02</span><span className="field-hint">The ground</span></div>
            <div className="field-group">
              <div className="field-label">
                <span>Select Sport Ground</span>
                <span className="field-hint">Category</span>
              </div>
              <div className="sport-picker" role="radiogroup" aria-label="Sport ground category">
                {BOOKING_CATEGORIES.map((sport) => (
                  <button
                    key={sport}
                    type="button"
                    role="radio"
                    aria-checked={category === sport}
                    className={`sport-option ${category === sport ? 'selected' : ''}`}
                    onClick={() => setCategory(sport)}
                  >
                    <SportIcon category={sport} size={20} />
                    <span>{sport}</span>
                  </button>
                ))}
              </div>
              {errors.category && <div className="field-error">{errors.category}</div>}
            </div>

            <div className="form-step"><span className="form-step-num">03</span><span className="field-hint">Squad & date</span></div>
            <div className="two-col-fields">
              <div className="field-group">
                <label className="field-label" htmlFor="booking-players">
                  Number of Players
                  <span className="field-hint">2–40</span>
                </label>
                <div className="stepper">
                  <button type="button" className="stepper-btn" onClick={() => bumpPlayers(-1)} aria-label="Decrease players">−</button>
                  <input
                    id="booking-players"
                    type="number"
                    min={2}
                    max={40}
                    step={1}
                    className={`field-input ${errors.playersCount ? 'has-error' : ''}`}
                    value={playersCount}
                    onChange={(e) => {
                      setPlayersCount(e.target.value);
                      if (errors.playersCount) {
                        setErrors((prev) => ({ ...prev, playersCount: '' }));
                      }
                    }}
                  />
                  <button type="button" className="stepper-btn" onClick={() => bumpPlayers(1)} aria-label="Increase players">+</button>
                </div>
                {errors.playersCount && (
                  <div className="field-error">{errors.playersCount}</div>
                )}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="booking-date">
                  Booking Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={getTodayDateString()}
                  className={`field-input mono ${errors.date ? 'has-error' : ''}`}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
                  }}
                />
                {errors.date && <div className="field-error">{errors.date}</div>}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
              <Link to="/bookings" className="btn btn-secondary">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Booking Request'}
              </button>
            </div>
          </form>
        </section>

        <aside
          className="pass-card reveal"
          style={{ animationDelay: '240ms' }}
          aria-label="Live booking summary"
          ref={passRef}
          onMouseMove={handlePassMove}
          onMouseLeave={handlePassLeave}
        >
          <div className="pass-holo" />
          <div className="pass-top">
            <div className="pass-top-row">
              <div className="pass-kicker">Ground Pass · Admit Squad</div>
              <span className="pass-sport-icon">
                <SportIcon category={category} size={20} />
              </span>
            </div>
            <h2 className="pass-title">
              {title.trim() || 'Untitled Ground Session'}
            </h2>
          </div>

          <div className="pass-perf" />

          <div className="pass-body">
            <div className="pass-grid">
              <div>
                <div className="pass-key">Requested By</div>
                <div className="pass-val">{user?.name || '—'}</div>
              </div>
              <div>
                <div className="pass-key">Sport Ground</div>
                <div className="pass-val">{category}</div>
              </div>
              <div>
                <div className="pass-key">Players</div>
                <div className="pass-val big">{playersCount || '—'}</div>
              </div>
              <div>
                <div className="pass-key">Date</div>
                <div className="pass-val mono" style={{ fontSize: 13 }}>{formattedPreviewDate}</div>
              </div>
            </div>

            <div className="pipeline-box">
              <div className="pipeline-label">Fixed Approval Order</div>
              <div className="pipeline-steps">
                {BOOKING_STATUSES.map((st, idx) => (
                  <div
                    key={st}
                    className={`pipeline-step ${idx === 0 ? 'current' : ''}`}
                  >
                    {st}
                  </div>
                ))}
              </div>
            </div>

            <div className="pass-barcode">
              <div className="barcode" />
              <div className="barcode-code">
                PL-{category.slice(0, 3).toUpperCase()}
                <br />
                {(date || '').replaceAll('-', '')}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
