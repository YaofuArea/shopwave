const { Pool } = require('pg');
const logger = require('../logger');

let pool = null;
let usingMock = false;

function getPool() {
  if (pool) return pool;
  pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://shopwave:shopwave@localhost:5432/shopwave',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });
  pool.on('error', (err) => logger.error('PG pool error', { error: err.message }));
  return pool;
}

async function query(sql, params) {
  const start = Date.now();
  const result = await getPool().query(sql, params);
  const duration = Date.now() - start;
  if (duration > 100) logger.warn('Slow query', { sql: sql.substring(0, 80), duration });
  return result;
}

async function testConnection() {
  try {
    await query('SELECT 1');
    logger.info('PostgreSQL connected');
    return true;
  } catch (err) {
    logger.warn('PostgreSQL unavailable, using in-memory data', { error: err.message });
    usingMock = true;
    return false;
  }
}

module.exports = { query, testConnection, isUsingMock: () => usingMock };
