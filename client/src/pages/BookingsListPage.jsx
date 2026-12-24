import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BOOKING_STATUSES,
  bookingsApi,
  getNextStatus,
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import CategoryQueueBar from '../components/CategoryQueueBar';
import StatusBadge from '../components/StatusBadge';
import { SportIcon } from '../components/SportIcon';
import EditBookingModal from '../components/EditBookingModal';
import Ticker from '../components/Ticker';
import { initials } from '../hooks/useCountUp';

function DateCell({ iso }) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return <span>—</span>;
  const day = d.toLocaleDateString('en-GB', { day: '2-digit' });
  const rest = d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', weekday: 'short' });
  return (
    <div className="date-cell">
      <span className="date-day">{day}</span>
      <span className="date-rest">{rest}</span>
    </div>
  );
}

export default function BookingsListPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState([]);
  const [totalNotCompleted, setTotalNotCompleted] = useState(0);

  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, statsRes] = await Promise.all([
        bookingsApi.list(),
        bookingsApi.statsByCategory(),
      ]);
      setBookings(listRes.data || []);
      setStats(statsRes.data || []);
      setTotalNotCompleted(statsRes.totalNotCompleted || 0);
    } catch (err) {
      setError(err.message || 'Could not load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const statusCounts = useMemo(() => {
    const counts = { All: bookings.length };
    for (const s of BOOKING_STATUSES) counts[s] = 0;
    for (const b of bookings) {
      if (counts[b.status] !== undefined) counts[b.status] += 1;
    }
    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && b.category !== categoryFilter) return false;
      if (q) {
        const hay = `${b.title} ${b.userName} ${b.category} ${b.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, categoryFilter, searchQuery]);

  async function handleAdvanceStatus(booking) {
    const nextStatus = getNextStatus(booking.status);
    if (!nextStatus) return;

    setBusyId(booking.id);
    setError('');
    setNotice('');
    try {
      await bookingsApi.advanceStatus(booking.id, nextStatus);
      setNotice(`"${booking.title}" advanced from ${booking.status} to ${nextStatus}.`);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Failed to advance booking status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveEdit(id, payload) {
    setError('');
    setNotice('');
    await bookingsApi.update(id, payload);
    setNotice('Booking updated successfully.');
    await fetchData();
  }

  async function handleDelete(booking) {
    const confirmed = window.confirm(
      `Delete booking "${booking.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBusyId(booking.id);
    setError('');
    setNotice('');
    try {
      await bookingsApi.remove(booking.id);
      setNotice(`Deleted "${booking.title}".`);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Failed to delete booking.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
    <Ticker bookings={bookings} />
    <main className="page-container">
      <div className="page-header reveal">
        <div>
          <div className="page-kicker">
            {isAdmin ? 'Admin Operations Desk' : 'Player Reservations'}
          </div>
          <h1 className="page-title">
            Ground
            <span className="outline">Schedule</span>
          </h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Manage all campus sports ground requests and advance approvals step by step.'
              : 'View your submitted ground reservations and track approval progress.'}
          </p>
        </div>

        {!isAdmin && (
          <Link to="/bookings/new" className="btn btn-primary">
            + New Booking
          </Link>
        )}
      </div>

      {error && (
        <div className="alert-banner alert-error">
          <span>{error}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setError('')}>
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div className="alert-banner alert-success">
          <span>{notice}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNotice('')}>
            Dismiss
          </button>
        </div>
      )}

      <CategoryQueueBar
        stats={stats}
        totalNotCompleted={totalNotCompleted}
        selectedCategory={categoryFilter}
        onSelectCategory={setCategoryFilter}
      />

      <section className="panel reveal" style={{ animationDelay: '200ms' }}>
        <div className="toolbar">
          <div className="segmented-control" role="tablist" aria-label="Filter by status">
            {['All', ...BOOKING_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                className={`seg-btn ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                <span>{status}</span>
                <span className="seg-count">{statusCounts[status] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="toolbar-right">
            {categoryFilter !== 'All' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setCategoryFilter('All')}
              >
                Sport: {categoryFilter} ×
              </button>
            )}
            <div className="search-wrap">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                className="search-input"
                placeholder="Search title or player..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search bookings"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="boot-ring" style={{ margin: '0 auto 18px' }} />
            <h3>Loading schedule...</h3>
            <p>Fetching latest ground reservations from the server.</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-ball">
              <SportIcon category="Football" size={26} />
            </div>
            <h3>No bookings match this view</h3>
            <p>
              {statusFilter !== 'All' || categoryFilter !== 'All' || searchQuery
                ? 'Try clearing your status or sport filters.'
                : 'Submit your first sports ground reservation to get started.'}
            </p>
            {!isAdmin && statusFilter === 'All' && categoryFilter === 'All' && !searchQuery && (
              <Link to="/bookings/new" className="btn btn-primary">
                Create Booking
              </Link>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Match / Session</th>
                  <th>Ground</th>
                  <th>Players</th>
                  <th>Date</th>
                  <th>Status</th>
                  {isAdmin && <th style={{ textAlign: 'right' }}>Admin Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking, rowIndex) => {
                  const nextStatus = getNextStatus(booking.status);
                  const isBusy = busyId === booking.id;

                  return (
                    <tr key={booking.id} style={{ animationDelay: `${260 + rowIndex * 55}ms` }}>
                      <td className="mono id-cell">
                        #{booking.id.slice(-6).toUpperCase()}
                      </td>
                      <td>
                        <div className="booking-title-cell">{booking.title}</div>
                        <div className="booking-sub-cell">
                          <span className="mini-avatar">{initials(booking.userName)}</span>
                          {booking.userName}
                        </div>
                      </td>
                      <td>
                        <span className="sport-chip">
                          <span className="sport-chip-icon">
                            <SportIcon category={booking.category} size={13} />
                          </span>
                          {booking.category}
                        </span>
                      </td>
                      <td className="players-cell">
                        {booking.playersCount}
                        <small>PLR</small>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <DateCell iso={booking.date} />
                      </td>
                      <td>
                        <StatusBadge status={booking.status} showPipeline />
                      </td>
                      {isAdmin && (
                        <td>
                          <div className="actions-cell">
                            {nextStatus && (
                              <button
                                type="button"
                                className="btn btn-advance"
                                disabled={isBusy}
                                onClick={() => handleAdvanceStatus(booking)}
                              >
                                {isBusy ? '...' : `→ ${nextStatus}`}
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              disabled={isBusy}
                              onClick={() => setEditingBooking(booking)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-ghost"
                              disabled={isBusy}
                              onClick={() => handleDelete(booking)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingBooking && (
        <EditBookingModal
          booking={editingBooking}
          onClose={() => setEditingBooking(null)}
          onSave={handleSaveEdit}
        />
      )}
    </main>
    </>
  );
}
