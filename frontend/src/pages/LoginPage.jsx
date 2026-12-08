import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login, token, role } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') {
        await api('/auth/register', { method: 'POST', body: form });
      }
      const res = await api('/auth/login', { method: 'POST', body: { email: form.email, password: form.password } });
      login(res.data.customer, res.data.token);
      navigate(res.data.customer.role === 'agent' ? '/agent' : '/book');
    } catch (err) {
      setError(err.errors ? err.errors.join('. ') : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-grid">
      <section className="hero">
        <h1>Your parcel, always<br />where you can see it.</h1>
        <p>Book a pickup in under a minute, watch every hand-off, and cancel any time before it leaves the hub.</p>
        <ul className="hero-steps">
          <li><b>Booked</b> label printed at your origin hub</li>
          <li><b>In transit</b> moving between hubs</li>
          <li><b>Out for delivery</b> with a rider near you</li>
        </ul>
      </section>

      <section className="panel" aria-labelledby="auth-title">
        <h2 id="auth-title">{mode === 'login' ? 'Log in' : 'Create your account'}</h2>
        {token && (
          <p className="notice">You are already logged in as {role}. <button className="link" onClick={() => navigate('/my-parcels')}>Go to my parcels</button></p>
        )}
        <form onSubmit={submit} className="form">
          {mode === 'register' && (
            <>
              <label>Full name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
              <label>Phone (10 digits)<input value={form.phone} onChange={set('phone')} inputMode="numeric" maxLength={10} autoComplete="tel" /></label>
            </>
          )}
          <label>Email<input type="email" required value={form.email} onChange={set('email')} autoComplete="email" /></label>
          <label>Password<input type="password" required minLength={6} value={form.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
        <p className="switch">
          {mode === 'login' ? 'New to SwiftParcel?' : 'Already have an account?'}{' '}
          <button className="link" onClick={() => { setError(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </section>
    </div>
  );
}
