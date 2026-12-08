// Couleur d'avatar : unique pour chaque nom (toujours la même pour un même nom)
const HUES = [212, 168, 142, 262, 336, 28, 190, 240];

export const initials = (name = '') => {
  const w = name.replace(/-/g, ' ').split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] || '?') + (w[1]?.[0] || '')).toUpperCase();
};

export const avatarStyle = (name = '') => {
  const h = HUES[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % HUES.length];
  return { background: `linear-gradient(135deg,hsl(${h},52%,42%),hsl(${h + 22},55%,30%))` };
};

export function fmtDate(iso, full = false) {
  const d = new Date(iso), now = new Date();
  if (full) return d.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'Hier';
  return d.toLocaleDateString('fr-FR', d.getFullYear() === now.getFullYear()
    ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
}

// Interlocuteur affiché dans la liste : expéditeur (réception) ou destinataire (envoyés, brouillons)
export const counterpart = (m) =>
  m.dossier === 'inbox' ? m.expediteur_nom : m.destinataire_nom || m.recipient_email || 'Sans destinataire';

export function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/\d/.test(pw)) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return pw ? Math.max(s, 1) : 0;
}
export const STRENGTH_LABELS = ['', 'Mot de passe faible', 'Mot de passe moyen', 'Mot de passe solide', 'Mot de passe très solide'];
