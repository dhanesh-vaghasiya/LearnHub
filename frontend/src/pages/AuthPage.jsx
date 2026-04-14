import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { api } from '../api/client';
import { useApp } from '../context/AppContext';

export default function AuthPage({ mode }) {
  const { setUser, notify } = useApp();
  const navigate = useNavigate();

  const isLogin = mode === 'login';
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [values, setValues] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
  });

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      setSubmitting(true);

      const payload = isLogin
        ? {
            email: values.email,
            password: values.password,
          }
        : {
            full_name: values.full_name,
            email: values.email,
            password: values.password,
            confirm_password: values.confirm_password,
          };

      const response = isLogin ? await api.login(payload) : await api.register(payload);

      setUser(response.user || null);
      notify(response.message || (isLogin ? 'Logged in successfully.' : 'Account created successfully.'));
      navigate('/');
    } catch (submitError) {
      setError(submitError.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  const heading = isLogin ? 'Login to your workspace' : 'Start your resource library';
  const description = isLogin
    ? 'Pick up where you left off and keep your library organized.'
    : 'Create an account once, then manage everything from a single dashboard.';

  return (
    <section className="page-grid page-grid--auth">
      <div className="panel auth-card">
        <span className="eyebrow">{isLogin ? 'Welcome back' : 'Create account'}</span>
        <h1 className="section-title">{heading}</h1>
        <p className="section-copy">{description}</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin ? (
            <div className="field">
              <label htmlFor="full-name">Full name</label>
              <input id="full-name" type="text" value={values.full_name} onChange={(event) => updateField('full_name', event.target.value)} required />
            </div>
          ) : null}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={values.email} onChange={(event) => updateField('email', event.target.value)} required />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={values.password} onChange={(event) => updateField('password', event.target.value)} required />
          </div>

          {!isLogin ? (
            <div className="field">
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                id="confirm-password"
                type="password"
                value={values.confirm_password}
                onChange={(event) => updateField('confirm_password', event.target.value)}
                required
              />
            </div>
          ) : null}

          {error ? <div className="flash-message flash-message--error">{error}</div> : null}

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? 'Please wait...' : isLogin ? 'Login' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? (
            <>
              Don't have an account? <Link to="/register">Sign up here</Link>
            </>
          ) : (
            <>
              Already have an account? <Link to="/login">Login instead</Link>
            </>
          )}
        </p>
      </div>

      <aside className="panel info-card">
        <span className="eyebrow">Why this workflow works</span>
        <ul className="info-list">
          <li>The React app talks to Flask through the same JSON API used by the backend.</li>
          <li>Session cookies are preserved through the Vite proxy for seamless auth flows.</li>
          <li>Search, upload, and delete all update the current UI without a page refresh.</li>
        </ul>
      </aside>
    </section>
  );
}