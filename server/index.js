require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const { testConnection } = require('./config/db');
const { connect: connectRedis } = require('./config/redis');
const { migrate } = require('./db/migrate');
const { seed } = require('./db/seed');
const { register } = require('./metrics');
const metricsMiddleware = require('./middleware/metrics');
const { apiLimiter } = require('./middleware/rateLimiter');
const logger = require('./logger');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(metricsMiddleware);
app.use('/api', apiLimiter);

// Structured request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info('request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      ms: Date.now() - start,
      ip: req.ip,
    });
  });
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok', ts: new Date() }));

// Prometheus scrape endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ message: 'Internal server error' });
});

async function bootstrap() {
  await connectRedis();
  const dbOk = await testConnection();
  if (dbOk) {
    await migrate();
    await seed();
  }
  app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
}

bootstrap().catch(err => {
  logger.error('Bootstrap failed', { error: err.message });
  process.exit(1);
});
