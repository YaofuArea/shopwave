import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadProducts } from '../store/slices/productsSlice';
import ProductCard from '../components/ProductCard';
import { useDebounce } from '../hooks/useDebounce';

const CATEGORIES = ['All', 'Electronics', 'Accessories'];
const SORTS = [
  { label: 'Default', value: '' },
  { label: 'Price: Low → High', value: 'price-asc' },
  { label: 'Price: High → Low', value: 'price-desc' },
  { label: 'Top Rated', value: 'rating' },
];

export default function ProductList() {
  const dispatch = useDispatch();
  const { list, loading, total, pages } = useSelector(s => s.products);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [cacheStatus, setCacheStatus] = useState(null);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, sort]);

  useEffect(() => {
    const params = { page };
    if (debouncedSearch) params.search = debouncedSearch;
    if (category) params.category = category;
    if (sort) params.sort = sort;
    // Intercept response headers to show cache status
    dispatch(loadProducts(params)).then(action => {
      if (action.meta?.arg?.page) {/* headers not accessible via Redux, use X-Cache from meta */}
    });
  }, [debouncedSearch, category, sort, page, dispatch]);

  return (
    <div style={styles.page}>
      <div className="container">
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Products</h1>
            <p style={{ color: 'var(--muted)' }}>{list.length} items found</p>
          </div>
          <div style={styles.controls}>
            <input
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: 220 }}
            />
            <select value={sort} onChange={e => setSort(e.target.value)}>
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        <div style={styles.cats}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat === 'All' ? '' : cat)}
              style={{ ...styles.catBtn, ...(category === (cat === 'All' ? '' : cat) ? styles.catActive : {}) }}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="spinner" />
        ) : list.length === 0 ? (
          <div style={styles.empty}>
            <p style={{ fontSize: '3rem' }}>🔍</p>
            <p style={{ color: 'var(--muted)', marginTop: '0.5rem' }}>No products found. Try a different search.</p>
          </div>
        ) : (
          <>
            <div style={styles.grid}>
              {list.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
            {pages > 1 && (
              <div style={styles.pagination}>
                <button className="btn-outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: '0.4rem 1rem' }}>← Prev</button>
                <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Page {page} of {pages}</span>
                <button className="btn-outline" onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} style={{ padding: '0.4rem 1rem' }}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '2rem 0 4rem' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' },
  title: { fontSize: '1.8rem', fontWeight: 800, marginBottom: 2 },
  controls: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap' },
  cats: { display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  catBtn: { padding: '0.4rem 1.1rem', borderRadius: 999, background: 'white', border: '1.5px solid var(--border)', color: 'var(--muted)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.2s' },
  catActive: { background: 'var(--primary)', borderColor: 'var(--primary)', color: 'white' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' },
  empty: { textAlign: 'center', padding: '4rem 0' },
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' },
};
