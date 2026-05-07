import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { removeFromCart, updateQty, selectCartTotal } from '../store/slices/cartSlice';

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(s => s.cart.items);
  const total = useSelector(selectCartTotal);

  if (items.length === 0) return (
    <div style={styles.empty}>
      <p style={{ fontSize: '4rem' }}>🛒</p>
      <h2 style={{ marginTop: '1rem', fontWeight: 700 }}>Your cart is empty</h2>
      <p style={{ color: 'var(--muted)', margin: '0.5rem 0 1.5rem' }}>Add some products to get started.</p>
      <Link to="/products"><button className="btn-primary" style={{ padding: '0.75rem 2rem' }}>Browse Products</button></Link>
    </div>
  );

  return (
    <div style={styles.page}>
      <div className="container">
        <h1 style={styles.title}>Shopping Cart</h1>
        <div style={styles.layout}>
          <div style={styles.itemsCol}>
            {items.map(item => (
              <div key={item.id} className="card" style={styles.item}>
                <img src={item.image} alt={item.name} style={styles.thumb} />
                <div style={styles.itemInfo}>
                  <Link to={`/products/${item.id}`} style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text)' }}>{item.name}</Link>
                  <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: '2px 0 8px' }}>{item.category}</p>
                  <div style={styles.qtyRow}>
                    <button onClick={() => item.qty > 1 ? dispatch(updateQty({ id: item.id, qty: item.qty - 1 })) : dispatch(removeFromCart(item.id))} style={styles.qtyBtn}>−</button>
                    <span style={styles.qty}>{item.qty}</span>
                    <button onClick={() => dispatch(updateQty({ id: item.id, qty: item.qty + 1 }))} style={styles.qtyBtn}>+</button>
                  </div>
                </div>
                <div style={styles.itemRight}>
                  <span style={styles.itemPrice}>${(item.price * item.qty).toFixed(2)}</span>
                  <button className="btn-danger" style={{ fontSize: '0.8rem', padding: '0.35rem 0.8rem', marginTop: '0.5rem' }} onClick={() => dispatch(removeFromCart(item.id))}>Remove</button>
                </div>
              </div>
            ))}
          </div>

          <div style={styles.summary}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontWeight: 700, marginBottom: '1rem' }}>Order Summary</h2>
              {items.map(i => (
                <div key={i.id} style={styles.summaryRow}>
                  <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{i.name} × {i.qty}</span>
                  <span style={{ fontWeight: 600 }}>${(i.price * i.qty).toFixed(2)}</span>
                </div>
              ))}
              <div style={styles.divider} />
              <div style={{ ...styles.summaryRow, fontSize: '1.1rem', fontWeight: 700 }}>
                <span>Subtotal</span>
                <span style={{ color: 'var(--primary)' }}>${total.toFixed(2)}</span>
              </div>
              <div style={{ ...styles.summaryRow, color: 'var(--success)', fontWeight: 600, fontSize: '0.9rem' }}>
                <span>Shipping</span><span>Free</span>
              </div>
              <button className="btn-primary" style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', marginTop: '1.25rem' }} onClick={() => navigate('/checkout')}>
                Proceed to Checkout →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '2rem 0 4rem' },
  title: { fontSize: '1.8rem', fontWeight: 800, marginBottom: '1.5rem' },
  layout: { display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' },
  itemsCol: { flex: '1 1 500px', display: 'flex', flexDirection: 'column', gap: '1rem' },
  item: { display: 'flex', gap: '1rem', padding: '1rem', alignItems: 'center' },
  thumb: { width: 90, height: 90, objectFit: 'cover', borderRadius: 10, flexShrink: 0 },
  itemInfo: { flex: 1 },
  qtyRow: { display: 'flex', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 30, height: 30, background: '#f1f5f9', border: '1px solid var(--border)', borderRadius: 6, fontWeight: 700, fontSize: '1rem', cursor: 'pointer' },
  qty: { fontWeight: 700, minWidth: 24, textAlign: 'center' },
  itemRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', flexShrink: 0 },
  itemPrice: { fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' },
  summary: { flex: '0 1 300px', minWidth: 260 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' },
  divider: { border: 0, borderTop: '1px solid var(--border)', margin: '0.75rem 0' },
  empty: { textAlign: 'center', padding: '6rem 1rem' },
};
