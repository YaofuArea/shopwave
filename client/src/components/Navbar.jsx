import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { selectCartCount } from '../store/slices/cartSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(s => s.auth.user);
  const count = useSelector(selectCartCount);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <div className="container" style={styles.inner}>
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>🛍</span> ShopWave
        </Link>
        <div style={styles.links}>
          <Link to="/products" style={styles.link}>Products</Link>
          <Link to="/cart" style={styles.cartLink}>
            🛒 Cart
            {count > 0 && <span className="badge" style={{ marginLeft: 4 }}>{count}</span>}
          </Link>
          {user ? (
            <div style={styles.userArea}>
              <span style={styles.userName}>Hi, {user.name.split(' ')[0]}</span>
              <button className="btn-outline" onClick={handleLogout} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>Logout</button>
            </div>
          ) : (
            <Link to="/login"><button className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>Login</button></Link>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: { background: 'white', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  inner: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 },
  logo: { display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '1.3rem', color: 'var(--primary)', letterSpacing: '-0.5px' },
  logoIcon: { fontSize: '1.4rem' },
  links: { display: 'flex', alignItems: 'center', gap: '1.5rem' },
  link: { color: 'var(--muted)', fontWeight: 500, transition: 'color 0.2s' },
  cartLink: { color: 'var(--text)', fontWeight: 600, display: 'flex', alignItems: 'center' },
  userArea: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  userName: { color: 'var(--muted)', fontSize: '0.9rem' },
};
