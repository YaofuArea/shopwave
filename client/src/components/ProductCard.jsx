import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();

  return (
    <div className="card" style={styles.card}>
      <Link to={`/products/${product.id}`}>
        <div style={styles.imgWrap}>
          <img src={product.image} alt={product.name} style={styles.img} loading="lazy" />
        </div>
      </Link>
      <div style={styles.body}>
        <span style={styles.category}>{product.category}</span>
        <Link to={`/products/${product.id}`}>
          <h3 style={styles.name}>{product.name}</h3>
        </Link>
        <div style={styles.meta}>
          <span className="stars">{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}</span>
          <span style={styles.reviews}>({product.reviews.toLocaleString()})</span>
        </div>
        <div style={styles.footer}>
          <span style={styles.price}>${product.price}</span>
          <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => dispatch(addToCart(product))}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: { overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'default' },
  imgWrap: { height: 200, overflow: 'hidden', background: '#f1f5f9' },
  img: { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' },
  body: { padding: '1rem' },
  category: { fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { margin: '0.3rem 0 0.4rem', fontSize: '1rem', fontWeight: 700, color: 'var(--text)', lineHeight: 1.3 },
  meta: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.8rem' },
  reviews: { fontSize: '0.8rem', color: 'var(--muted)' },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  price: { fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)' },
};
