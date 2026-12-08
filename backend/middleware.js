const crypto = require('crypto');
const { q } = require('./db');

const hash = (t) => crypto.createHash('sha256').update(t).digest('hex');
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Vérifie le jeton de session (en-tête Authorization: Bearer <jeton>)
const requireAuth = wrap(async (req, res, next) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Session invalide ou expirée.' });
  const rows = await q(
    'SELECT u.id, u.nom, u.email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.jeton = ? AND s.date_expiration > ?',
    [hash(token), new Date()]
  );
  if (!rows.length) return res.status(401).json({ error: 'Session invalide ou expirée.' });
  req.user = rows[0];
  req.tokenHash = hash(token);
  next();
});

module.exports = { hash, wrap, requireAuth };
