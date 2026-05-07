const client = require('prom-client');

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_ms',
  help: 'HTTP request duration in milliseconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [5, 10, 25, 50, 100, 250, 500, 1000, 2500],
  registers: [register],
});

const httpRequestTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

const cacheHits = new client.Counter({
  name: 'cache_hits_total',
  help: 'Redis cache hits',
  labelNames: ['key_prefix'],
  registers: [register],
});

const cacheMisses = new client.Counter({
  name: 'cache_misses_total',
  help: 'Redis cache misses',
  labelNames: ['key_prefix'],
  registers: [register],
});

const activeConnections = new client.Gauge({
  name: 'active_connections',
  help: 'Number of active HTTP connections',
  registers: [register],
});

const orderTotal = new client.Counter({
  name: 'orders_placed_total',
  help: 'Total orders placed',
  registers: [register],
});

const orderValue = new client.Histogram({
  name: 'order_value_dollars',
  help: 'Order value distribution in dollars',
  buckets: [10, 50, 100, 250, 500, 1000, 2500],
  registers: [register],
});

module.exports = { register, httpRequestDuration, httpRequestTotal, cacheHits, cacheMisses, activeConnections, orderTotal, orderValue };
