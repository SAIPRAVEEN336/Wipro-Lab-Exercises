import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const DEMO_ACCOUNTS = [
  { label: 'Attendee', email: 'user@eventify.dev', password: 'user123', role: 'user' },
  { label: 'Organizer', email: 'organizer@eventify.dev', password: 'organizer123', role: 'organizer' },
  { label: 'Admin', email: 'admin@eventify.dev', password: 'admin123', role: 'admin' }
];

export default function Auth() {
  const [params] = useSearchParams();
  const mode = params.get('mode') === 'register' ? 'register' : 'login';
  const next = params.get('next');
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(field) {
    return (event) => setForm({ ...form, [field]: event.target.value });
  }

  function switchMode() {
    setError('');
    const query = new URLSearchParams(params);
    query.set('mode', mode === 'login' ? 'register' : 'login');
    if (mode === 'login') query.set('next', next || '');
    navigate(`/login?${query.toString()}`);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const loggedIn = await login(form.email, form.password);
        const destination = next || (loggedIn.role === 'admin' ? '/admin' : loggedIn.role === 'organizer' ? '/organizer' : '/bookings');
        navigate(destination, { replace: true });
      } else {
        const created = await register(form.name, form.email, form.password, form.role);
        navigate(created.role === 'organizer' ? '/organizer' : '/', { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(account) {
    setForm({
      name: '',
      email: account.email,
      password: account.password,
      role: account.role === 'admin' ? 'user' : account.role
    });
    setError('');
  }

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true" />
      <div className="container auth-grid">
        <div className="auth-intro">
          <span className="eyebrow light">
            <Icon name="sparkles" size={16} />
            Eventify account
          </span>
          <h1>Welcome to the front row.</h1>
          <p>
            Sign in to book tickets, manage your reservations, or open your organizer dashboard and run your
            events.
          </p>
          <ul className="auth-points">
            <li>
              <Icon name="ticket" size={18} />
              Save your bookings in one place
            </li>
            <li>
              <Icon name="users" size={18} />
              Track attendance and revenue
            </li>
            <li>
              <Icon name="check" size={18} />
              Secure, simple checkout
            </li>
          </ul>
        </div>

        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              onClick={() => switchMode()}
              role="tab"
              aria-selected={mode === 'login'}
            >
              Sign in
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'active' : ''}
              onClick={() => switchMode()}
              role="tab"
              aria-selected={mode === 'register'}
            >
              Create account
            </button>
          </div>

          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="muted">
            {mode === 'login'
              ? 'Sign in to continue to Eventify.'
              : 'Join as an attendee or start hosting events.'}
          </p>

          {error && (
            <div className="form-error">
              <Icon name="alert" size={17} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            {mode === 'register' && (
              <label>
                Full name
                <input
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={updateField('name')}
                  placeholder="Alex Morgan"
                  required
                />
              </label>
            )}

            <label>
              Email
              <input
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={updateField('email')}
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={form.password}
                onChange={updateField('password')}
                placeholder={mode === 'login' ? 'Enter your password' : 'At least 6 characters'}
                minLength={6}
                required
              />
            </label>

            {mode === 'register' && (
              <label>
                Account type
                <select value={form.role} onChange={updateField('role')}>
                  <option value="user">Attendee</option>
                  <option value="organizer">Organizer</option>
                </select>
              </label>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="demo-box">
            <h3>Demo accounts</h3>
            <div className="demo-list">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  type="button"
                  key={account.email}
                  className="demo-item"
                  onClick={() => fillDemo(account)}
                >
                  <span>
                    <strong>{account.label}</strong>
                    <small>{account.email}</small>
                  </span>
                  <span className="demo-password">{account.password}</span>
                </button>
              ))}
            </div>
            <p>Click an account to fill the form, then sign in.</p>
          </div>
        </div>
      </div>
    </div>
  );
}