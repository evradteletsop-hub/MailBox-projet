// Données de démonstration : compte principal Evrad TELETSOP + messages inspirés de la maquette
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initDb, q } = require('./db');

const PASSWORD = 'Mailbox2026';
const users = [
  ['Evrad TELETSOP', 'evrad@mailbox.com'],
  ['Sophie Martin', 'sophie.martin@mailbox.com'],
  ['Équipe Mailbox', 'equipe@mailbox.com'],
  ['Karim Diallo', 'karim@mailbox.com'],
  ['Léa Dubois', 'lea@mailbox.com'],
  ['Marc Okafor', 'marc@mailbox.com'],
  ['Inès Bernard', 'ines@mailbox.com'],
];
const day = 864e5;
const msgs = [
  ['sophie.martin@mailbox.com', 'Réunion de projet demain', "Bonjour Evrad,\n\nJe te confirme la réunion de projet demain à 10h en salle B.\nNous passerons en revue l'avancement de l'interface et les prochaines étapes avant la livraison.\n\nPeux-tu préparer une courte démonstration ?\n\nÀ demain,\nSophie", 0, 0],
  ['equipe@mailbox.com', 'Bienvenue sur MailBoX', "Merci de vous être inscrit. Découvrez comment archiver, épingler et mettre vos messages en favoris.", 0.1, 0],
  ['karim@mailbox.com', 'Rapport mensuel', 'Voici le rapport du mois, dis-moi ce que tu en penses.', 1, 1],
  ['lea@mailbox.com', 'Photos du week-end', "Je t'envoie les photos de la sortie à la plage !", 1.2, 1],
  ['marc@mailbox.com', 'Facture novembre', 'Ci-joint la facture du mois de novembre.', 7, 1],
  ['ines@mailbox.com', 'Invitation anniversaire', "Tu es invité(e) à mon anniversaire samedi soir, à partir de 19h.", 9, 1],
];

(async () => {
  await initDb();
  const hash = await bcrypt.hash(PASSWORD, 10);
  const ids = {};
  for (const [nom, email] of users) {
    const ex = (await q('SELECT id FROM users WHERE email = ?', [email]))[0];
    ids[email] = ex ? ex.id : (await q('INSERT INTO users (nom, email, mot_de_passe) VALUES (?,?,?)', [nom, email, hash])).insertId;
  }
  const me = ids['evrad@mailbox.com'];
  if ((await q('SELECT id FROM messages WHERE owner_id = ? LIMIT 1', [me])).length) {
    console.log('Données de démonstration déjà présentes.');
    process.exit(0);
  }
  for (const [from, objet, contenu, ago, lu] of msgs) {
    const date = new Date(Date.now() - ago * day);
    const sql = 'INSERT INTO messages (owner_id, dossier, sender_id, recipient_id, recipient_email, objet, contenu, date_envoi, lu) VALUES (?,?,?,?,?,?,?,?,?)';
    await q(sql, [me, 'inbox', ids[from], me, 'evrad@mailbox.com', objet, contenu, date, lu]);
  }
  console.log(`Terminé. Connexion : evrad@mailbox.com / ${PASSWORD}  (les autres comptes ont le même mot de passe)`);
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
