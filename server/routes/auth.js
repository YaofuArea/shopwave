const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { query, isUsingMock } = require('../config/db');
const { signTokens, verifyRefresh } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const logger = require('../logger');

const MOCK_USER = { id: 1, name: 'Demo User', email: 'demo@shopwave.com', password_hash: null };

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

router.post('/login', authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid input', errors: parsed.error.flatten() });

  const { email, password } = parsed.data;

  try {
    let user;
    if (isUsingMock()) {
      if (email !== 'demo@shopwave.com' || password !== '123456')
        return res.status(401).json({ message: 'Invalid credentials' });
      user = MOCK_USER;
    } else {
      const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
      user = rows[0];
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });
      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
    }

    const tokens = signTokens(user);
    logger.info('User logged in', { userId: user.id, email: user.email });
    res.json({ user: { id: user.id, name: user.name, email: user.email }, ...tokens });
  } catch (err) {
    logger.error('Login error', { error: err.message });
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/refresh', async (req, res) => {
  const { refresh_token } = req.body;
  if (!refresh_token) return res.status(401).json({ message: 'No refresh token' });
  try {
    const payload = verifyRefresh(refresh_token);
    let user;
    if (isUsingMock()) {
      user = MOCK_USER;
    } else {
      const { rows } = await query('SELECT id, name, email FROM users WHERE id = $1', [payload.id]);
      user = rows[0];
    }
    if (!user) return res.status(401).json({ message: 'User not found' });
    res.json(signTokens(user));
  } catch {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});

module.exports = router;
