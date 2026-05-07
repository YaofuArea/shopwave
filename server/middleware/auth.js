const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'shopwave-dev-secret-change-in-prod';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'shopwave-refresh-secret';

function signTokens(user) {
  const payload = { id: user.id, email: user.email, name: user.name };
  const access_token = jwt.sign(payload, SECRET, { expiresIn: '15m' });
  const refresh_token = jwt.sign({ id: user.id }, REFRESH_SECRET, { expiresIn: '7d' });
  return { access_token, refresh_token };
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'No token' });
  try {
    req.user = jwt.verify(header.slice(7), SECRET);
    next();
  } catch (err) {
    res.status(401).json({ message: err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token' });
  }
}

function verifyRefresh(token) {
  return jwt.verify(token, REFRESH_SECRET);
}

module.exports = { signTokens, requireAuth, verifyRefresh };
