const Redis = require('ioredis');
const logger = require('../logger');
const { cacheHits, cacheMisses } = require('../metrics');

let client = null;
let connected = false;

function getClient() {
  if (client) return client;
  client = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
    maxRetriesPerRequest: 1,
    lazyConnect: true,
    enableOfflineQueue: false,
    retryStrategy: (times) => times > 3 ? null : Math.min(times * 500, 3000),
  });
  client.on('connect', () => { connected = true; logger.info('Redis connected'); });
  client.on('error', (err) => { connected = false; logger.warn('Redis unavailable', { error: err.message }); });
  return client;
}

async function cacheGet(key) {
  const prefix = key.split(':')[0];
  if (!connected) { cacheMisses.inc({ key_prefix: prefix }); return null; }
  try {
    const val = await getClient().get(key);
    if (val) { cacheHits.inc({ key_prefix: prefix }); return JSON.parse(val); }
    cacheMisses.inc({ key_prefix: prefix });
    return null;
  } catch { cacheMisses.inc({ key_prefix: prefix }); return null; }
}

async function cacheSet(key, value, ttlSeconds = 60) {
  if (!connected) return;
  try { await getClient().setex(key, ttlSeconds, JSON.stringify(value)); } catch {}
}

async function cacheDel(pattern) {
  if (!connected) return;
  try {
    const keys = await getClient().keys(pattern);
    if (keys.length) await getClient().del(...keys);
  } catch {}
}

async function connect() {
  try { await getClient().connect(); } catch {}
}

module.exports = { cacheGet, cacheSet, cacheDel, connect, isConnected: () => connected };
