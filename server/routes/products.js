const router = require('express').Router();
const { z } = require('zod');
const { query, isUsingMock } = require('../config/db');
const { cacheGet, cacheSet } = require('../config/redis');
const logger = require('../logger');

const MOCK_PRODUCTS = require('../data').products;

const querySchema = z.object({
  category: z.string().optional(),
  search: z.string().max(100).optional(),
  sort: z.enum(['price-asc', 'price-desc', 'rating', '']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

router.get('/', async (req, res) => {
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid query', errors: parsed.error.flatten() });

  const { category, search, sort, page, limit } = parsed.data;
  const cacheKey = `products:${JSON.stringify({ category, search, sort, page, limit })}`;

  const cached = await cacheGet(cacheKey);
  if (cached) return res.set('X-Cache', 'HIT').json(cached);

  try {
    let data;
    if (isUsingMock()) {
      data = mockFilter(MOCK_PRODUCTS, { category, search, sort });
      const total = data.length;
      const offset = (page - 1) * limit;
      data = { products: data.slice(offset, offset + limit), total, page, pages: Math.ceil(total / limit) };
    } else {
      const conditions = [];
      const params = [];
      if (category) { conditions.push(`category = $${params.push(category)}`); }
      if (search) { conditions.push(`name ILIKE $${params.push('%' + search + '%')}`); }

      const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
      const orderBy = sort === 'price-asc' ? 'price ASC' : sort === 'price-desc' ? 'price DESC' : sort === 'rating' ? 'rating DESC' : 'id ASC';
      const offset = (page - 1) * limit;

      const [countRes, rowsRes] = await Promise.all([
        query(`SELECT COUNT(*) FROM products ${where}`, params),
        query(`SELECT * FROM products ${where} ORDER BY ${orderBy} LIMIT ${limit} OFFSET ${offset}`, params),
      ]);

      const total = parseInt(countRes.rows[0].count);
      data = { products: rowsRes.rows, total, page, pages: Math.ceil(total / limit) };
    }

    await cacheSet(cacheKey, data, 30);
    res.set('X-Cache', 'MISS').json(data);
  } catch (err) {
    logger.error('Products fetch error', { error: err.message });
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ message: 'Invalid id' });

  const cacheKey = `product:${id}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return res.set('X-Cache', 'HIT').json(cached);

  try {
    let product;
    if (isUsingMock()) {
      product = MOCK_PRODUCTS.find(p => p.id === id);
    } else {
      const { rows } = await query('SELECT * FROM products WHERE id = $1', [id]);
      product = rows[0];
    }
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await cacheSet(cacheKey, product, 120);
    res.set('X-Cache', 'MISS').json(product);
  } catch (err) {
    logger.error('Product fetch error', { error: err.message });
    res.status(500).json({ message: 'Server error' });
  }
});

function mockFilter(products, { category, search, sort }) {
  let r = [...products];
  if (category) r = r.filter(p => p.category === category);
  if (search) r = r.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  if (sort === 'price-asc') r.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') r.sort((a, b) => b.price - a.price);
  if (sort === 'rating') r.sort((a, b) => b.rating - a.rating);
  return r;
}

module.exports = router;
