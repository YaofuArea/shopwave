/**
 * Stress Test — ramp to 500 VU, find breaking point
 * Goal: identify max throughput, failure threshold, and degradation curve
 * Run: k6 run load-tests/stress.js
 *
 * Stages:
 *   Ramp:   0→100→200→300→500 VU (aggressive)
 *   Spike:  instant jump to 1000 VU (5s)
 *   Drain:  500→0 VU
 */
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const BASE = __ENV.BASE_URL || 'http://localhost:4000';

const errorRate = new Rate('errors');
const successRate = new Rate('successes');
const p99 = new Trend('p99_latency');

export const options = {
  stages: [
    { duration: '1m', target: 100 },
    { duration: '1m', target: 200 },
    { duration: '1m', target: 300 },
    { duration: '2m', target: 500 },
    { duration: '30s', target: 1000 }, // spike
    { duration: '30s', target: 500 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    // These WILL breach under stress — that's the point
    // Breaking point is where p99 > 2000ms or error_rate > 10%
    http_req_duration: ['p(99)<2000'],
    errors: ['rate<0.10'],
  },
};

export default function () {
  const start = Date.now();
  const r = http.get(`${BASE}/api/products`);
  p99.add(Date.now() - start);

  const ok = check(r, {
    'status 200': res => res.status === 200,
    'response < 2s': res => res.timings.duration < 2000,
  });

  errorRate.add(!ok);
  successRate.add(ok);

  sleep(0.1);
}

export function handleSummary(data) {
  const rps = data.metrics.http_reqs?.values?.rate?.toFixed(1) || 'N/A';
  const p50 = data.metrics.http_req_duration?.values['p(50)']?.toFixed(0) || 'N/A';
  const p95 = data.metrics.http_req_duration?.values['p(95)']?.toFixed(0) || 'N/A';
  const p99v = data.metrics.http_req_duration?.values['p(99)']?.toFixed(0) || 'N/A';
  const errRate = ((data.metrics.errors?.values?.rate || 0) * 100).toFixed(2);

  const summary = `
╔══════════════════════════════════════════╗
║        STRESS TEST RESULTS               ║
╠══════════════════════════════════════════╣
║  Throughput:     ${rps.padEnd(8)} req/s          ║
║  Latency p50:    ${p50.padEnd(8)} ms             ║
║  Latency p95:    ${p95.padEnd(8)} ms             ║
║  Latency p99:    ${p99v.padEnd(8)} ms             ║
║  Error rate:     ${errRate.padEnd(8)} %              ║
╚══════════════════════════════════════════╝
`;
  console.log(summary);
  return { 'load-tests/stress-summary.txt': summary };
}
