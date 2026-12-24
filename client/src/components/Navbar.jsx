import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PitchMark } from './SportIcon';
import { initials } from '../hooks/useCountUp';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/bookings" className="brand-lockup">
          <span className="brand-mark">
            <PitchMark size={20} />
          </span>
          <span>
            Pitch<em>line</em>
          </span>
          <span className="live-pill">
            <span className="live-dot" />
            LIVE
          </span>
        </NavLink>

        <nav className="nav-links" aria-label="Main Navigation">
          <NavLink
            to="/bookings"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Schedule
          </NavLink>
          {!isAdmin && (
            <NavLink
              to="/bookings/new"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              New Booking
            </NavLink>
          )}
        </nav>

        {user && (
          <div className="nav-user">
            <div className="user-meta">
              <span className={`user-avatar ${isAdmin ? 'admin' : ''}`}>{initials(user.name)}</span>
              <span className="user-name">{user.name}</span>
              <span className={`role-tag ${isAdmin ? 'admin' : ''}`}>
                {isAdmin ? 'Admin' : 'Player'}
              </span>
            </div>
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
