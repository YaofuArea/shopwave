import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCartTotal, clearCart } from '../store/slices/cartSlice';
import { placeOrder } from '../api';

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(s => s.cart.items);
  const total = useSelector(selectCartTotal);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '', card: '', expiry: '', cvv: '' });

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const { data } = await placeOrder({ items, total });
      setOrder(data);
      dispatch(clearCart());
      setStep(3);
    } catch {
      alert('Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !order) {
    navigate('/cart');
    return null;
  }

  return (
    <div style={styles.page}>
      <div className="container" style={{ maxWidth: 800 }}>
        {/* Steps */}
        <div style={styles.steps}>
          {['Shipping', 'Payment', 'Confirmation'].map((s, i) => (
            <div key={s} style={styles.stepItem}>
              <div style={{ ...styles.stepDot, background: step > i ? 'var(--success)' : step === i + 1 ? 'var(--primary)' : 'var(--border)', color: step > i || step === i + 1 ? 'white' : 'var(--muted)' }}>
                {step > i ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: step === i + 1 ? 700 : 400, color: step === i + 1 ? 'var(--text)' : 'var(--muted)' }}>{s}</span>
            </div>
          ))}
        </div>

        {/* Step 1 - Shipping */}
        {step === 1 && (
          <div className="card" style={styles.card}>
            <h2 style={styles.cardTitle}>Shipping Information</h2>
            <div style={styles.formGrid}>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={styles.label}>Full Name</label>
                <input value={form.name} onChange={set('name')} placeholder="John Doe" style={{ width: '100%' }} required />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={styles.label}>Email</label>
                <input type="email" value={form.email} onChange={set('email')} placeholder="john@example.com" style={{ width: '100%' }} required />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={styles.label}>Street Address</label>
                <input value={form.address} onChange={set('address')} placeholder="123 Main St" style={{ width: '100%' }} />
              </div>
              <div>
                <label style={styles.label}>City</label>
                <input value={form.city} onChange={set('city')} placeholder="San Francisco" style={{ width: '100%' }} />
              </div>
              <div>
                <label style={styles.label}>ZIP Code</label>
                <input placeholder="94102" style={{ width: '100%' }} />
              </div>
            </div>
            <div style={styles.btnRow}>
              <button className="btn-primary" style={{ padding: '0.75rem 2rem' }} onClick={() => setStep(2)}>Continue to Payment →</button>
            </div>
          </div>
        )}

        {/* Step 2 - Payment */}
        {step === 2 && (
          <div className="card" style={styles.card}>
            <h2 style={styles.cardTitle}>Payment Details</h2>
            <div style={styles.formGrid}>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={styles.label}>Card Number</label>
                <input value={form.card} onChange={set('card')} placeholder="4242 4242 4242 4242" style={{ width: '100%' }} maxLength={19} />
              </div>
              <div>
                <label style={styles.label}>Expiry Date</label>
                <input value={form.expiry} onChange={set('expiry')} placeholder="MM/YY" style={{ width: '100%' }} />
              </div>
              <div>
                <label style={styles.label}>CVV</label>
                <input value={form.cvv} onChange={set('cvv')} placeholder="123" maxLength={3} style={{ width: '100%' }} />
              </div>
            </div>

            <div style={styles.orderSummary}>
              <h3 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Order Summary</h3>
              {items.map(i => (
                <div key={i.id} style={styles.summaryRow}>
                  <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{i.name} × {i.qty}</span>
                  <span style={{ fontWeight: 600 }}>${(i.price * i.qty).toFixed(2)}</span>
                </div>
              ))}
              <div style={styles.divider} />
              <div style={{ ...styles.summaryRow, fontWeight: 800, fontSize: '1.1rem' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary)' }}>${total.toFixed(2)}</span>
              </div>
            </div>

            <div style={styles.btnRow}>
              <button className="btn-outline" style={{ padding: '0.75rem 1.5rem' }} onClick={() => setStep(1)}>← Back</button>
              <button className="btn-primary" style={{ padding: '0.75rem 2rem' }} disabled={loading} onClick={handlePlaceOrder}>
                {loading ? 'Placing Order...' : `Place Order · $${total.toFixed(2)}`}
              </button>
            </div>
          </div>
        )}

        {/* Step 3 - Confirmation */}
        {step === 3 && order && (
          <div className="card" style={{ ...styles.card, textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
            <h2 style={{ fontWeight: 800, fontSize: '1.8rem', marginBottom: '0.5rem' }}>Order Confirmed!</h2>
            <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>Thank you! Your order has been placed successfully.</p>
            <div style={styles.orderBadge}>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Order ID</span>
              <strong style={{ fontSize: '1.1rem', display: 'block', color: 'var(--primary)' }}>{order.id}</strong>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Total charged: <strong style={{ color: 'var(--text)' }}>${order.total.toFixed(2)}</strong>
            </p>
            <button className="btn-primary" style={{ padding: '0.75rem 2rem' }} onClick={() => navigate('/products')}>Continue Shopping</button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '2rem 0 4rem' },
  steps: { display: 'flex', gap: '1rem', marginBottom: '2rem', justifyContent: 'center', alignItems: 'center' },
  stepItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 },
  stepDot: { width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem' },
  card: { padding: '2rem' },
  cardTitle: { fontSize: '1.3rem', fontWeight: 700, marginBottom: '1.5rem' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' },
  label: { display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.3rem', color: 'var(--text)' },
  btnRow: { display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' },
  orderSummary: { background: '#f8fafc', borderRadius: 10, padding: '1.25rem', margin: '1.5rem 0' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' },
  divider: { border: 0, borderTop: '1px solid var(--border)', margin: '0.75rem 0' },
  orderBadge: { background: '#eef2ff', borderRadius: 10, padding: '1rem', margin: '0 auto 1.5rem', maxWidth: 240 },
};
