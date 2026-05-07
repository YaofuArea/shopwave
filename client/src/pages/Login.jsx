import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginThunk } from '../store/slices/authSlice';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(s => s.auth);
  const [form, setForm] = useState({ email: 'demo@shopwave.com', password: '123456' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginThunk(form));
    if (result.meta.requestStatus === 'fulfilled') navigate('/products');
  };

  return (
    <div style={styles.page}>
      <div className="card" style={styles.box}>
        <div style={styles.top}>
          <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>🛍 ShopWave</Link>
          <h2 style={styles.title}>Sign in to your account</h2>
          <p style={styles.hint}>
            Demo: <code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: 4 }}>demo@shopwave.com</code> / <code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: 4 }}>123456</code>
          </p>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Email</label>
          <input
            type="email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            style={{ width: '100%' }}
            required
          />
          <label style={styles.label}>Password</label>
          <input
            type="password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            style={{ width: '100%' }}
            required
          />
          <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', padding: '0.8rem', fontSize: '1rem', marginTop: '0.5rem' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
          <Link to="/products" style={{ color: 'var(--primary)', fontWeight: 600 }}>Browse as guest →</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' },
  box: { width: '100%', maxWidth: 420, padding: '2rem' },
  top: { textAlign: 'center', marginBottom: '1.5rem' },
  title: { fontSize: '1.4rem', fontWeight: 700, margin: '0.75rem 0 0.4rem' },
  hint: { color: 'var(--muted)', fontSize: '0.85rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  label: { fontWeight: 600, fontSize: '0.9rem', color: 'var(--text)' },
  error: { background: '#fef2f2', border: '1px solid #fecaca', color: 'var(--danger)', borderRadius: 8, padding: '0.6rem 1rem', marginBottom: '1rem', fontSize: '0.9rem' },
};
