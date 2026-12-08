const router = require('express').Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { q } = require('../db');
const { hash, wrap, requireAuth } = require('../middleware');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SESSION_DAYS = 7;
const TEAM_EMAIL = 'equipe@mailbox.com';

const pub = (u) => ({ id: u.id, nom: u.nom, email: u.email });

async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await q('INSERT INTO sessions (user_id, jeton, date_expiration) VALUES (?,?,?)', [
    userId, hash(token), new Date(Date.now() + SESSION_DAYS * 864e5),
  ]);
  return token;
}

// Message de bienvenue envoyé par l'« Équipe Mailbox » à chaque nouvel inscrit
async function welcome(user) {
  let team = (await q('SELECT id FROM users WHERE email = ?', [TEAM_EMAIL]))[0];
  if (!team) {
    const pw = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
    const r = await q('INSERT INTO users (nom, email, mot_de_passe) VALUES (?,?,?)', ['Équipe Mailbox', TEAM_EMAIL, pw]);
    team = { id: r.insertId };
  }
  await q(
    'INSERT INTO messages (owner_id, dossier, sender_id, recipient_id, recipient_email, objet, contenu, date_envoi, lu) VALUES (?,?,?,?,?,?,?,?,0)',
    [user.id, 'inbox', team.id, user.id, user.email, 'Bienvenue sur MailBoX',
      `Bonjour ${user.nom},\n\nMerci de vous être inscrit. Vous pouvez écrire, archiver, épingler et mettre vos messages en favoris.\n\nL'équipe MailBoX`,
      new Date()]
  );
}

router.post('/register', wrap(async (req, res) => {
  const nom = String(req.body.nom || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const confirm = String(req.body.confirm || '');
  if (nom.length < 2) return res.status(400).json({ error: 'Le nom complet est requis (2 caractères minimum).' });
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Adresse e-mail invalide.' });
  if (password.length < 8) return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
  if (password !== confirm) return res.status(400).json({ error: 'Les mots de passe ne correspondent pas.' });
  if ((await q('SELECT id FROM users WHERE email = ?', [email])).length)
    return res.status(409).json({ error: 'Cette adresse e-mail est déjà utilisée.' });
  const r = await q('INSERT INTO users (nom, email, mot_de_passe) VALUES (?,?,?)', [nom, email, await bcrypt.hash(password, 10)]);
  const user = { id: r.insertId, nom, email };
  await welcome(user);
  res.status(201).json({ user: pub(user), token: await createSession(user.id) });
}));

router.post('/login', wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) return res.status(400).json({ error: 'Veuillez saisir votre e-mail et votre mot de passe.' });
  const user = (await q('SELECT * FROM users WHERE email = ?', [email]))[0];
  if (!user || !(await bcrypt.compare(password, user.mot_de_passe)))
    return res.status(401).json({ error: 'E-mail ou mot de passe incorrect.' });
  await q('DELETE FROM sessions WHERE date_expiration < ?', [new Date()]);
  res.json({ user: pub(user), token: await createSession(user.id) });
}));

router.post('/logout', requireAuth, wrap(async (req, res) => {
  await q('DELETE FROM sessions WHERE jeton = ?', [req.tokenHash]);
  res.json({ ok: true });
}));

router.get('/me', requireAuth, (req, res) => res.json({ user: pub(req.user) }));

module.exports = router;
