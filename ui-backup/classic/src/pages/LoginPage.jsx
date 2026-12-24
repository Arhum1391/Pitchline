import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PitchMark } from '../components/SportIcon';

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
      <aside className="auth-editorial">
        <svg className="auth-court-svg" viewBox="0 0 800 900" fill="none" preserveAspectRatio="xMidYMid slice">
          <rect x="60" y="60" width="680" height="780" stroke="white" strokeWidth="2" />
          <line x1="60" y1="450" x2="740" y2="450" stroke="white" strokeWidth="2" />
          <circle cx="400" cy="450" r="110" stroke="white" strokeWidth="2" />
          <circle cx="400" cy="450" r="6" fill="white" />
          <rect x="210" y="60" width="380" height="150" stroke="white" strokeWidth="2" />
          <rect x="290" y="60" width="220" height="65" stroke="white" strokeWidth="2" />
          <rect x="210" y="690" width="380" height="150" stroke="white" strokeWidth="2" />
          <rect x="290" y="775" width="220" height="65" stroke="white" strokeWidth="2" />
        </svg>

        <div className="brand-lockup" style={{ color: '#ffffff', position: 'relative', zIndex: 1 }}>
          <span className="brand-mark" style={{ background: 'rgba(255,255,255,0.16)' }}>
            <PitchMark size={18} />
          </span>
          <span>Pitchline</span>
        </div>

        <div className="auth-editorial-content">
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.78 }}>
            Campus Athletics Operations
          </div>
          <h1>Reserve every pitch, court, and turf in one ledger.</h1>
          <p>
            Submit ground reservations, track verification and confirmation stages in real time,
            and coordinate campus match schedules without double-bookings.
          </p>
        </div>

        <div className="auth-specs">
          <div>
            <div className="auth-spec-num">05</div>
            <div className="auth-spec-label">Sport Grounds</div>
          </div>
          <div>
            <div className="auth-spec-num">04</div>
            <div className="auth-spec-label">Approval Stages</div>
          </div>
          <div>
            <div className="auth-spec-num">JWT</div>
            <div className="auth-spec-label">Role-Scoped Access</div>
          </div>
        </div>
      </aside>

      <main className="auth-form-pane">
        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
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
              style={{ width: '100%', height: 42 }}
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
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemo('admin@grounds.edu')}
              >
                Admin Login
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemo('arhum.fareed@grounds.edu')}
              >
                Player Login
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
