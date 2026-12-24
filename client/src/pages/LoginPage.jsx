import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PitchMark } from '../components/SportIcon';
import Stage from '../components/Stage';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  function fillDemo(demoEmail) {
    setMode('login');
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password);
      }
      navigate('/bookings', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-layout">
      <Stage />
      <aside className="auth-editorial">
        <svg className="auth-court-svg" viewBox="0 0 1100 900" fill="none" preserveAspectRatio="xMidYMid slice">
          <g stroke="#d4ff3a" strokeOpacity="0.35" strokeWidth="2">
            <rect className="draw" x="60" y="80" width="980" height="740" rx="4" />
            <line className="draw d2" x1="550" y1="80" x2="550" y2="820" />
            <circle className="draw d2" cx="550" cy="450" r="120" />
            <rect className="draw d3" x="60" y="250" width="170" height="400" />
            <rect className="draw d3" x="870" y="250" width="170" height="400" />
            <rect className="draw d4" x="60" y="350" width="70" height="200" />
            <rect className="draw d4" x="970" y="350" width="70" height="200" />
          </g>
          <circle cx="550" cy="450" r="6" fill="#d4ff3a" />
        </svg>
        <span className="auth-ball" aria-hidden="true" />

        <div className="brand-lockup reveal" style={{ position: 'relative', zIndex: 1 }}>
          <span className="brand-mark">
            <PitchMark size={20} />
          </span>
          <span>
            Pitch<em>line</em>
          </span>
        </div>

        <div className="auth-editorial-content">
          <div className="auth-eyebrow reveal" style={{ animationDelay: '150ms' }}>
            <span className="live-dot" />
            Campus Athletics Operations
          </div>
          <h1 className="reveal" style={{ animationDelay: '250ms' }}>
            Own the
            <br />
            <span className="outline">pitch.</span>
            <br />
            <span className="glow">Book it.</span>
          </h1>
          <p className="reveal" style={{ animationDelay: '400ms' }}>
            Reserve every pitch, court, and turf in one ledger. Track verification and
            confirmation in real time, with zero double-bookings.
          </p>
        </div>

        <div className="auth-specs reveal" style={{ animationDelay: '550ms' }}>
          <div className="auth-spec">
            <div className="auth-spec-num">05</div>
            <div className="auth-spec-label">Sport Grounds</div>
          </div>
          <div className="auth-spec">
            <div className="auth-spec-num">04</div>
            <div className="auth-spec-label">Approval Stages</div>
          </div>
          <div className="auth-spec">
            <div className="auth-spec-num">JWT</div>
            <div className="auth-spec-label">Role-Scoped Access</div>
          </div>
        </div>
      </aside>

      <main className="auth-form-pane">
        <div className="auth-card reveal" style={{ animationDelay: '200ms' }}>
          <h2 className="auth-card-title">
            {mode === 'login' ? 'Welcome back' : 'Join the squad'}
          </h2>
          <p className="auth-card-sub">
            {mode === 'login'
              ? 'Sign in to manage your ground reservations.'
              : 'Create a player account to start booking grounds.'}
          </p>
          <div className="auth-tabs" role="tablist" data-mode={mode}>
            <span className="auth-tab-indicator" aria-hidden="true" />
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create account
            </button>
          </div>

          {error && <div className="alert-banner alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div className="field-group">
                <label className="field-label" htmlFor="auth-name">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="field-input"
                  placeholder="e.g. Bilal Ahmed"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="field-group">
              <label className="field-label" htmlFor="auth-email">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className="field-input"
                placeholder="name@grounds.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className="field-input"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', height: 50, fontSize: 15 }}
              disabled={submitting}
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign in to Pitchline'
                : 'Create Player Account'}
            </button>
          </form>

          <div className="demo-box">
            <div className="demo-label">Seeded Demo Accounts (Quick Fill)</div>
            <div className="demo-buttons">
              <button
                type="button"
                className="demo-btn"
                onClick={() => fillDemo('admin@grounds.edu')}
              >
                <span className="user-avatar admin">KW</span>
                <span>
                  <div className="demo-btn-name">Khair ul Wara</div>
                  <div className="demo-btn-role">Admin Login</div>
                </span>
              </button>
              <button
                type="button"
                className="demo-btn"
                onClick={() => fillDemo('arhum.fareed@grounds.edu')}
              >
                <span className="user-avatar">AF</span>
                <span>
                  <div className="demo-btn-name">Arhum Fareed</div>
                  <div className="demo-btn-role">Player Login</div>
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
