import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadProduct } from '../store/slices/productsSlice';
import { addToCart } from '../store/slices/cartSlice';

export default function ProductDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current: product, loading } = useSelector(s => s.products);

  useEffect(() => {
    dispatch(loadProduct(id));
  }, [id, dispatch]);

  if (loading) return <div className="spinner" style={{ marginTop: '6rem' }} />;
  if (!product) return null;

  const stars = Math.round(product.rating);

  return (
    <div style={styles.page}>
      <div className="container">
        <Link to="/products" style={styles.back}>← Back to products</Link>
        <div className="card" style={styles.box}>
          <div style={styles.imgSide}>
            <img src={product.image} alt={product.name} style={styles.img} />
          </div>
          <div style={styles.info}>
            <span style={styles.category}>{product.category}</span>
            <h1 style={styles.name}>{product.name}</h1>
            <div style={styles.rating}>
              <span className="stars">{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span>
              <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{product.rating} · {product.reviews.toLocaleString()} reviews</span>
            </div>
            <p style={styles.desc}>{product.description}</p>
            <div style={styles.priceRow}>
              <span style={styles.price}>${product.price}</span>
              <span style={styles.freeShip}>Free shipping</span>
            </div>
            <div style={styles.actions}>
              <button
                className="btn-primary"
                style={{ padding: '0.85rem 2rem', fontSize: '1rem', flex: 1 }}
                onClick={() => { dispatch(addToCart(product)); navigate('/cart'); }}
              >
                Add to Cart
              </button>
              <button
                className="btn-outline"
                style={{ padding: '0.85rem 1.5rem', fontSize: '1rem' }}
                onClick={() => dispatch(addToCart(product))}
              >
                + Wishlist
              </button>
            </div>
            <div style={styles.badges}>
              <span style={styles.badge}>✓ In Stock</span>
              <span style={styles.badge}>↩ 30-day returns</span>
              <span style={styles.badge}>🔒 Secure checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '2rem 0 4rem' },
  back: { display: 'inline-block', color: 'var(--primary)', fontWeight: 600, marginBottom: '1.5rem', fontSize: '0.95rem' },
  box: { display: 'flex', flexWrap: 'wrap', overflow: 'hidden' },
  imgSide: { flex: '1 1 340px', minHeight: 360, background: '#f1f5f9' },
  img: { width: '100%', height: '100%', objectFit: 'cover', minHeight: 360 },
  info: { flex: '1 1 320px', padding: '2rem' },
  category: { fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: 1 },
  name: { fontSize: '1.8rem', fontWeight: 900, margin: '0.5rem 0 0.6rem', lineHeight: 1.2 },
  rating: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' },
  desc: { color: 'var(--muted)', lineHeight: 1.7, marginBottom: '1.5rem' },
  priceRow: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' },
  price: { fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' },
  freeShip: { background: '#dcfce7', color: '#16a34a', padding: '0.3rem 0.7rem', borderRadius: 6, fontSize: '0.8rem', fontWeight: 600 },
  actions: { display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' },
  badges: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' },
  badge: { background: '#f1f5f9', color: 'var(--muted)', fontSize: '0.8rem', padding: '0.3rem 0.7rem', borderRadius: 6 },
};
