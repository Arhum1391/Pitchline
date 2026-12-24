import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PitchMark } from './SportIcon';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/bookings" className="brand-lockup">
          <span className="brand-mark">
            <PitchMark size={18} />
          </span>
          <span>Pitchline</span>
        </NavLink>

        <nav className="nav-links" aria-label="Main Navigation">
          <NavLink
            to="/bookings"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Schedule
          </NavLink>
          {user?.role !== 'admin' && (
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
              <span className="user-name">{user.name}</span>
              <span className={`role-tag ${user.role === 'admin' ? 'admin' : ''}`}>
                {user.role === 'admin' ? 'Admin' : 'Player'}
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
