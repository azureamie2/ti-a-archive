const jwt = require('jsonwebtoken');
const db = require('../db/database');

const JWT_SECRET = process.env.JWT_SECRET || 'studyhub-super-secret-key-2026';

/**
 * Extracts and verifies the logged-in user from Authorization: Bearer <token>.
 * Returns null if unauthenticated, expired, or invalid (never throws).
 */
function getOptionalUser(req) {
  const authHeader = req?.headers?.authorization;
  if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || !decoded.id) return null;
    const user = db
      .prepare('SELECT id, nim_or_email, name, role FROM users WHERE id = ?')
      .get(decoded.id);
    return user || null;
  } catch {
    return null;
  }
}

function requireUser(req, res, next) {
  const user = getOptionalUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Silakan masuk akun terlebih dahulu untuk menyimpan progres dan poin.' });
  }
  req.user = user;
  next();
}

module.exports = {
  JWT_SECRET,
  getOptionalUser,
  requireUser
};
