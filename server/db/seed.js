const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const logger = require('../logger');

const PRODUCTS = [
  { name: 'AirPods Pro 2', category: 'Electronics', price: 249, rating: 4.8, reviews: 2341, image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=400', description: 'Active noise cancellation, Adaptive Transparency, Personalized Spatial Audio.', stock: 150 },
  { name: 'MacBook Air M3', category: 'Electronics', price: 1099, rating: 4.9, reviews: 1876, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400', description: '18-hour battery, 8-core CPU, 10-core GPU. Fanless and silent.', stock: 80 },
  { name: 'Mechanical Keyboard', category: 'Accessories', price: 129, rating: 4.7, reviews: 934, image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400', description: 'TKL layout, Cherry MX switches, RGB backlight.', stock: 200 },
  { name: 'Sony WH-1000XM5', category: 'Electronics', price: 349, rating: 4.8, reviews: 3102, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', description: 'Industry-leading noise cancellation, 30-hour battery.', stock: 120 },
  { name: 'Logitech MX Master 3', category: 'Accessories', price: 99, rating: 4.6, reviews: 1567, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400', description: 'Electromagnetic scrolling, ergonomic design, multi-device.', stock: 300 },
  { name: 'iPad Pro 12.9"', category: 'Electronics', price: 1099, rating: 4.7, reviews: 2210, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400', description: 'M2 chip, Liquid Retina XDR display, Apple Pencil support.', stock: 60 },
  { name: 'USB-C Hub 7-in-1', category: 'Accessories', price: 49, rating: 4.5, reviews: 788, image: 'https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?w=400', description: '4K HDMI, 100W PD, SD card reader, 3× USB-A.', stock: 500 },
  { name: 'Samsung 27" Monitor', category: 'Electronics', price: 399, rating: 4.6, reviews: 1122, image: 'https://images.unsplash.com/photo-1527443224154-c4a573d5b6b4?w=400', description: '4K UHD, 144Hz, HDR600, USB-C 90W charging.', stock: 90 },
  { name: 'Anker 65W Charger', category: 'Accessories', price: 39, rating: 4.7, reviews: 5821, image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', description: 'GaN technology, charges MacBook, iPad, iPhone simultaneously.', stock: 1000 },
  { name: 'Dell XPS 15', category: 'Electronics', price: 1799, rating: 4.6, reviews: 892, image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400', description: 'Intel Core i9, 32GB RAM, OLED display, RTX 4070.', stock: 45 },
];

async function seed() {
  const { rowCount } = await query('SELECT 1 FROM products LIMIT 1');
  if (rowCount > 0) { logger.info('DB already seeded, skipping'); return; }

  const hash = await bcrypt.hash('123456', 10);
  await query(`INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING`,
    ['Demo User', 'demo@shopwave.com', hash]);

  for (const p of PRODUCTS) {
    await query(
      `INSERT INTO products (name, category, price, rating, reviews, image, description, stock) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [p.name, p.category, p.price, p.rating, p.reviews, p.image, p.description, p.stock]
    );
  }

  logger.info(`Seeded ${PRODUCTS.length} products and 1 user`);
}

module.exports = { seed };
