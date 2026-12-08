const router = require('express').Router();
const { q } = require('../db');
const { wrap, requireAuth } = require('../middleware');

router.use(requireAuth);

const SELECT = `SELECT m.id, m.dossier, m.objet, m.contenu, m.date_envoi, m.lu, m.favori, m.epingle, m.archive,
  m.supprime_le, m.recipient_email, s.nom AS expediteur_nom, s.email AS expediteur_email, r.nom AS destinataire_nom
  FROM messages m JOIN users s ON s.id = m.sender_id LEFT JOIN users r ON r.id = m.recipient_id`;

const LIVE = 'm.supprime_le IS NULL';
const FOLDERS = {
  inbox: `m.dossier='inbox' AND ${LIVE} AND m.archive=0`,
  sent: `m.dossier='sent' AND ${LIVE} AND m.archive=0`,
  drafts: `m.dossier='draft' AND ${LIVE}`,
  trash: 'm.supprime_le IS NOT NULL',
  archive: `m.archive=1 AND ${LIVE}`,
  starred: `m.favori=1 AND ${LIVE}`,
  all: LIVE,
};

const FILTERS = { unread: "m.dossier='inbox' AND m.lu=0", starred: 'm.favori=1', pinned: 'm.epingle=1' };
const SORTS = {
  recent: 'm.date_envoi DESC',
  old: 'm.date_envoi ASC',
  sender: "CASE WHEN m.dossier='inbox' THEN s.nom ELSE COALESCE(r.nom, m.recipient_email) END ASC, m.date_envoi DESC",
  unread: "(m.dossier='inbox' AND m.lu=0) DESC, m.date_envoi DESC",
};

const notFound = (res, msg = 'Message introuvable.') => res.status(404).json({ error: msg });

// Liste d'un dossier (+ recherche par mot clé, expéditeur ou objet) ; les épinglés d'abord
router.get('/', wrap(async (req, res) => {
  const where = FOLDERS[req.query.folder];
  if (!where) return res.status(400).json({ error: 'Dossier inconnu.' });
  const params = [req.user.id];
  let sql = `${SELECT} WHERE m.owner_id = ? AND ${where}`;
  const term = String(req.query.q || '').trim();
  if (term) {
    const like = `%${term.replace(/[\\%_]/g, '\\$&')}%`;
    sql += ' AND (m.objet LIKE ? OR m.contenu LIKE ? OR s.nom LIKE ? OR s.email LIKE ? OR m.recipient_email LIKE ? OR r.nom LIKE ?)';
    params.push(like, like, like, like, like, like);
  }
  if (FILTERS[req.query.filter]) sql += ` AND ${FILTERS[req.query.filter]}`;
  sql += ` ORDER BY m.epingle DESC, ${SORTS[req.query.sort] || SORTS.recent} LIMIT 200`;
  res.json(await q(sql, params));
}));

router.get('/counts', wrap(async (req, res) => {
  const [r] = await q(
    `SELECT SUM(dossier='inbox' AND lu=0 AND archive=0) AS nonLus, SUM(dossier='draft') AS brouillons,
            SUM(favori=1) AS favoris
     FROM messages WHERE owner_id = ? AND supprime_le IS NULL`, [req.user.id]);
  res.json({ nonLus: Number(r.nonLus) || 0, brouillons: Number(r.brouillons) || 0, favoris: Number(r.favoris) || 0 });
}));

// Envoi : une copie « envoyé » pour l'expéditeur, une copie « réception » pour le destinataire
router.post('/', wrap(async (req, res) => {
  const to = String(req.body.to || '').trim().toLowerCase();
  const objet = String(req.body.subject || '').trim().slice(0, 255);
  const contenu = String(req.body.body || '');
  if (!to) return res.status(400).json({ error: 'Veuillez saisir un destinataire.' });
  if (!objet && !contenu.trim()) return res.status(400).json({ error: 'Le message est vide.' });
  const dest = (await q('SELECT id FROM users WHERE email = ?', [to]))[0];
  if (!dest) return res.status(404).json({ error: 'Destinataire introuvable : aucun compte ne correspond à cette adresse.' });
  const now = new Date();
  const sql = `INSERT INTO messages (owner_id, dossier, sender_id, recipient_id, recipient_email, objet, contenu, date_envoi, lu)
               VALUES (?,?,?,?,?,?,?,?,?)`;
  const subj = objet || '(Sans objet)';
  await q(sql, [req.user.id, 'sent', req.user.id, dest.id, to, subj, contenu, now, 1]);
  await q(sql, [dest.id, 'inbox', req.user.id, dest.id, to, subj, contenu, now, 0]);
  if (req.body.draftId)
    await q("DELETE FROM messages WHERE id = ? AND owner_id = ? AND dossier = 'draft'", [req.body.draftId, req.user.id]);
  res.status(201).json({ ok: true });
}));

// Brouillon (création ou mise à jour automatique)
router.post('/draft', wrap(async (req, res) => {
  const { id, to = '', subject = '', body = '' } = req.body;
  const vals = [String(to).trim().toLowerCase().slice(0, 190), String(subject).slice(0, 255), String(body), new Date()];
  if (id) {
    const r = await q(
      "UPDATE messages SET recipient_email=?, objet=?, contenu=?, date_envoi=? WHERE id=? AND owner_id=? AND dossier='draft'",
      [...vals, id, req.user.id]);
    if (r.affectedRows) return res.json({ id });
  }
  const r = await q(
    "INSERT INTO messages (owner_id, dossier, sender_id, recipient_email, objet, contenu, date_envoi, lu) VALUES (?,?,?,?,?,?,?,1)",
    [req.user.id, 'draft', req.user.id, ...vals]);
  res.status(201).json({ id: r.insertId });
}));

// Vider la corbeille
router.delete('/trash/all', wrap(async (req, res) => {
  await q('DELETE FROM messages WHERE owner_id = ? AND supprime_le IS NOT NULL', [req.user.id]);
  res.json({ ok: true });
}));

// Lecture d'un message (marqué comme lu à l'ouverture)
router.get('/:id', wrap(async (req, res) => {
  const m = (await q(`${SELECT} WHERE m.id = ? AND m.owner_id = ?`, [req.params.id, req.user.id]))[0];
  if (!m) return notFound(res);
  if (m.dossier === 'inbox' && !m.lu) {
    await q('UPDATE messages SET lu = 1 WHERE id = ?', [m.id]);
    m.lu = 1;
  }
  res.json(m);
}));

// Favori, épinglage, archivage, lu/non lu
router.patch('/:id', wrap(async (req, res) => {
  const sets = [], params = [];
  for (const k of ['favori', 'epingle', 'archive', 'lu'])
    if (typeof req.body[k] === 'boolean') { sets.push(`${k} = ?`); params.push(req.body[k] ? 1 : 0); }
  if (!sets.length) return res.status(400).json({ error: 'Aucune modification demandée.' });
  const r = await q(`UPDATE messages SET ${sets.join(', ')} WHERE id = ? AND owner_id = ?`, [...params, req.params.id, req.user.id]);
  if (!r.affectedRows) return notFound(res);
  res.json({ ok: true });
}));

router.put('/:id/corbeille', wrap(async (req, res) => {
  const r = await q('UPDATE messages SET supprime_le = ? WHERE id = ? AND owner_id = ?', [new Date(), req.params.id, req.user.id]);
  return r.affectedRows ? res.json({ ok: true }) : notFound(res);
}));

router.put('/:id/restaurer', wrap(async (req, res) => {
  const r = await q('UPDATE messages SET supprime_le = NULL WHERE id = ? AND owner_id = ?', [req.params.id, req.user.id]);
  return r.affectedRows ? res.json({ ok: true }) : notFound(res);
}));

// Suppression définitive : uniquement depuis la corbeille (ou pour un brouillon)
router.delete('/:id', wrap(async (req, res) => {
  const r = await q(
    "DELETE FROM messages WHERE id = ? AND owner_id = ? AND (supprime_le IS NOT NULL OR dossier = 'draft')",
    [req.params.id, req.user.id]);
  return r.affectedRows ? res.json({ ok: true }) : notFound(res, "Message introuvable ou pas encore placé dans la corbeille.");
}));

module.exports = router;
