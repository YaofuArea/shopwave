const router = require('express').Router();
const { z } = require('zod');
const { query, isUsingMock } = require('../config/db');
const { cacheDel } = require('../config/redis');
const { requireAuth } = require('../middleware/auth');
const { orderTotal, orderValue } = require('../metrics');
const logger = require('../logger');

const orderSchema = z.object({
  items: z.array(z.object({
    id: z.number().int().positive(),
    name: z.string(),
    price: z.number().positive(),
    qty: z.number().int().positive(),
  })).min(1),
  total: z.number().positive(),
  shipping: z.object({
    name: z.string().optional(),
    email: z.string().email().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
  }).optional(),
});

router.post('/', async (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid order', errors: parsed.error.flatten() });

  const { items, total, shipping } = parsed.data;
  const orderId = 'ORD-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();

  try {
    if (!isUsingMock()) {
      const userId = req.user?.id || null;
      await query(
        `INSERT INTO orders (id, user_id, total, status, shipping_address) VALUES ($1, $2, $3, 'confirmed', $4)`,
        [orderId, userId, total, JSON.stringify(shipping || {})]
      );
      for (const item of items) {
        await query(
          `INSERT INTO order_items (order_id, product_id, qty, price) VALUES ($1, $2, $3, $4)`,
          [orderId, item.id, item.qty, item.price]
        );
      }
      await cacheDel('products:*');
    }

    orderTotal.inc();
    orderValue.observe(total);
    logger.info('Order placed', { orderId, total, itemCount: items.length });

    res.status(201).json({ id: orderId, items, total, status: 'confirmed', createdAt: new Date() });
  } catch (err) {
    logger.error('Order error', { error: err.message });
    res.status(500).json({ message: 'Failed to place order' });
  }
});

router.get('/', requireAuth, async (req, res) => {
  if (isUsingMock()) return res.json([]);
  try {
    const { rows } = await query(
      `SELECT o.*, json_agg(json_build_object('product_id', oi.product_id, 'qty', oi.qty, 'price', oi.price, 'name', p.name)) AS items
       FROM orders o LEFT JOIN order_items oi ON o.id = oi.order_id LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.user_id = $1 GROUP BY o.id ORDER BY o.created_at DESC LIMIT 20`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
