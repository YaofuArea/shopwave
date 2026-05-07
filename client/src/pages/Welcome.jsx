import { Link } from 'react-router-dom';

const features = [
  { icon: '⚡', title: 'Fast Delivery', desc: 'Same-day shipping on thousands of items.' },
  { icon: '🔒', title: 'Secure Payment', desc: 'Bank-level encryption on every transaction.' },
  { icon: '↩️', title: 'Easy Returns', desc: '30-day hassle-free return policy.' },
  { icon: '🎧', title: '24/7 Support', desc: 'Our team is always here to help you.' },
];

export default function Welcome() {
  return (
    <div>
      {/* Hero */}
      <section style={styles.hero}>
        <div className="container" style={styles.heroInner}>
          <div style={styles.heroText}>
            <h1 style={styles.heroH1}>Shop Smarter,<br />Live Better</h1>
            <p style={styles.heroDesc}>Discover thousands of products from top brands. Free shipping on orders over $50.</p>
            <div style={styles.heroBtns}>
              <Link to="/products"><button className="btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>Shop Now</button></Link>
              <Link to="/login"><button className="btn-outline" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>Sign In</button></Link>
            </div>
          </div>
          <div style={styles.heroVisual}>
            <div style={styles.heroCard}>
              <img src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=500" alt="Shopping" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 20 }} />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={styles.features}>
        <div className="container">
          <div style={styles.grid4}>
            {features.map(f => (
              <div key={f.title} className="card" style={styles.featureCard}>
                <div style={styles.featureIcon}>{f.icon}</div>
                <h3 style={{ fontWeight: 700, marginBottom: 4 }}>{f.title}</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={styles.cta}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginBottom: '0.75rem' }}>Ready to explore?</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '1.5rem', fontSize: '1.1rem' }}>Thousands of products waiting for you.</p>
          <Link to="/products"><button className="btn-primary" style={{ background: 'white', color: 'var(--primary)', padding: '0.9rem 2.5rem', fontSize: '1.05rem', fontWeight: 700 }}>Browse Products</button></Link>
        </div>
      </section>
    </div>
  );
}

const styles = {
  hero: { background: 'linear-gradient(135deg, #eef2ff 0%, #f8fafc 100%)', padding: '5rem 0' },
  heroInner: { display: 'flex', alignItems: 'center', gap: '3rem', flexWrap: 'wrap' },
  heroText: { flex: 1, minWidth: 280 },
  heroH1: { fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, lineHeight: 1.1, color: 'var(--text)', marginBottom: '1rem' },
  heroDesc: { fontSize: '1.1rem', color: 'var(--muted)', marginBottom: '2rem', maxWidth: 440 },
  heroBtns: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },
  heroVisual: { flex: 1, minWidth: 280 },
  heroCard: { borderRadius: 20, overflow: 'hidden', height: 360, boxShadow: '0 20px 60px rgba(99,102,241,0.2)' },
  features: { padding: '4rem 0' },
  grid4: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' },
  featureCard: { padding: '1.5rem', textAlign: 'center' },
  featureIcon: { fontSize: '2rem', marginBottom: '0.75rem' },
  cta: { background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)', padding: '4rem 0', marginBottom: 0 },
};
