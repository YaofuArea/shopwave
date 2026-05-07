/**
 * Smoke Test — 5 VU, 1 min
 * Goal: verify system works at minimal load, establish baseline
 * Run: k6 run load-tests/smoke.js
 */
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';

const BASE = __ENV.BASE_URL || 'http://localhost:4000';

const loginLatency = new Trend('login_latency_ms');
const productListLatency = new Trend('product_list_latency_ms');
const productDetailLatency = new Trend('product_detail_latency_ms');
const errorRate = new Rate('error_rate');

export const options = {
  vus: 5,
  duration: '1m',
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
    error_rate: ['rate<0.01'],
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

  // GET /health
  const health = http.get(`${BASE}/health`);
  check(health, { 'health ok': r => r.status === 200 });

  // GET /api/products
  const t1 = Date.now();
  const products = http.get(`${BASE}/api/products`, { headers });
  productListLatency.add(Date.now() - t1);
  const ok = check(products, {
    'products 200': r => r.status === 200,
    'has products array': r => r.json('products') !== null,
    'has X-Cache header': r => r.headers['X-Cache'] !== undefined,
  });
  errorRate.add(!ok);

  // GET /api/products/:id
  const t2 = Date.now();
  const detail = http.get(`${BASE}/api/products/1`, { headers });
  productDetailLatency.add(Date.now() - t2);
  check(detail, { 'product detail 200': r => r.status === 200 });

  sleep(1);
}
