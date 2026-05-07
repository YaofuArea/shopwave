/**
 * Load Test — ramp to 100 VU, 9 min total
 * Goal: measure throughput and latency under expected production load
 * Run: k6 run load-tests/load.js
 *
 * Stages:
 *   0→100 VU over 2 min  (ramp up)
 *   100 VU for 5 min     (sustained load)
 *   100→0 VU over 2 min  (ramp down)
 */
import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

const BASE = __ENV.BASE_URL || 'http://localhost:4000';

const cacheHitRate = new Rate('cache_hit_rate');
const orderSuccessRate = new Rate('order_success_rate');
const ordersPlaced = new Counter('orders_placed');

export const options = {
  stages: [
    { duration: '2m', target: 100 },
    { duration: '5m', target: 100 },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.02'],
    cache_hit_rate: ['rate>0.5'],
    order_success_rate: ['rate>0.95'],
  },
};

export function setup() {
  const res = http.post(`${BASE}/api/auth/login`,
    JSON.stringify({ email: 'demo@shopwave.com', password: '123456' }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  return { token: res.json('access_token') };
}

export default function (data) {
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${data.token}` };

  // Simulate realistic user journey weights:
  // 60% browse products, 25% view detail, 10% search, 5% place order
  const rand = Math.random();

  if (rand < 0.60) {
    group('browse products', () => {
      const sort = ['', 'price-asc', 'price-desc', 'rating'][Math.floor(Math.random() * 4)];
      const r = http.get(`${BASE}/api/products?sort=${sort}`, { headers });
      check(r, { 'list 200': res => res.status === 200 });
      cacheHitRate.add(r.headers['X-Cache'] === 'HIT');
    });
  } else if (rand < 0.85) {
    group('view product detail', () => {
      const id = Math.ceil(Math.random() * 8);
      const r = http.get(`${BASE}/api/products/${id}`, { headers });
      check(r, { 'detail 200': res => res.status === 200 });
      cacheHitRate.add(r.headers['X-Cache'] === 'HIT');
    });
  } else if (rand < 0.95) {
    group('search', () => {
      const terms = ['pro', 'mac', 'sony', 'usb', 'samsung'];
      const q = terms[Math.floor(Math.random() * terms.length)];
      const r = http.get(`${BASE}/api/products?search=${q}`, { headers });
      check(r, { 'search 200': res => res.status === 200 });
    });
  } else {
    group('place order', () => {
      const payload = {
        items: [{ id: 1, name: 'AirPods Pro 2', price: 249, qty: 1 }],
        total: 249,
        shipping: { name: 'Test User', email: 'test@k6.io', address: '1 Test St', city: 'SF' },
      };
      const r = http.post(`${BASE}/api/orders`, JSON.stringify(payload), { headers });
      const ok = check(r, { 'order 201': res => res.status === 201, 'has order id': res => res.json('id') !== null });
      orderSuccessRate.add(ok);
      if (ok) ordersPlaced.add(1);
    });
  }

  sleep(Math.random() * 2 + 0.5);
}
