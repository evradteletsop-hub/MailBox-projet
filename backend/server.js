require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { initDb, q } = require('./db');

const app = express();
app.use(helmet());
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',') }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false }), require('./routes/auth'));
app.use('/api/messages', require('./routes/messages'));

app.use((_req, res) => res.status(404).json({ error: 'Route introuvable.' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur.' });
});

const PORT = process.env.PORT || 5000;
initDb()
  .then(() => {
    // Les messages restent 30 jours dans la corbeille, puis sont supprimés définitivement
    const purge = () => q('DELETE FROM messages WHERE supprime_le < ?', [new Date(Date.now() - 30 * 864e5)]).catch(() => {});
    purge();
    setInterval(purge, 3600 * 1000);
    app.listen(PORT, () => console.log(`MailBoX API prête sur http://localhost:${PORT}`));
  })
  .catch((e) => {
    console.error('Impossible de se connecter à MySQL :', e.message);
    console.error('Vérifiez que MySQL est démarré et que le fichier .env est correct.');
    process.exit(1);
  });
