import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import Icon from './Icon';

// Fenêtre de rédaction avec enregistrement automatique du brouillon
export default function Compose({ init, onClose, onSent }) {
  const [f, setF] = useState({ to: init.to, subject: init.subject, body: init.body });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const idRef = useRef(init.id || null);
  const pending = useRef(Promise.resolve());
  const done = useRef(false);
  const dirty = useRef(false);

  const hasContent = (x) => x.to.trim() || x.subject.trim() || x.body.trim();

  const saveDraft = async (x) => {
    if (done.current || !hasContent(x)) return;
    const r = await api('/messages/draft', { method: 'POST', body: { id: idRef.current, ...x } });
    idRef.current = r.id;
    setSaved(true);
  };

  useEffect(() => {
    if (!dirty.current) return;
    setSaved(false);
    const t = setTimeout(() => {
      pending.current = pending.current.then(() => saveDraft(f)).catch(() => {});
    }, 1200);
    return () => clearTimeout(t);
  }, [f]);

  const set = (k) => (e) => { dirty.current = true; setF({ ...f, [k]: e.target.value }); };

  const close = async () => {
    if (dirty.current) {
      try { await pending.current; await saveDraft(f); } catch { /* ignoré */ }
    }
    done.current = true;
    onClose();
  };

  const send = async () => {
    setErr(''); setBusy(true); done.current = true;
    try {
      await pending.current;
      await api('/messages', { method: 'POST', body: { ...f, draftId: idRef.current } });
      onSent(); onClose();
    } catch (e) {
      done.current = false; setErr(e.message); setBusy(false);
    }
  };

  const discard = async () => {
    done.current = true;
    try { await pending.current; if (idRef.current) await api('/messages/' + idRef.current, { method: 'DELETE' }); } catch { /* ignoré */ }
    onClose();
  };

  return (
    <div className="cmp">
      <div className="h">
        <Icon name="mail" size={18} /><b>Nouveau message</b>
        <small>{saved && <><Icon name="check" size={14} />Brouillon enregistré</>}</small>
        <button className="xb" onClick={close} aria-label="Fermer"><Icon name="x" size={18} /></button>
      </div>
      <label className="ln"><span>À</span><input type="email" value={f.to} onChange={set('to')} placeholder="destinataire@mailbox.com" autoFocus={!init.to} /></label>
      <label className="ln"><span>Objet</span><input value={f.subject} onChange={set('subject')} /></label>
      <textarea className="bd" value={f.body} onChange={set('body')} placeholder="Écrivez votre message…" autoFocus={!!init.to} />
      {err && <div className="error" style={{ margin: '0 20px' }}>{err}</div>}
      <div className="ft">
        <button className="gbtn" onClick={send} disabled={busy}><Icon name="send" size={17} />{busy ? 'Envoi…' : 'Envoyer'}</button>
        <button className="redtxt" onClick={discard}><Icon name="trash" size={16} />Supprimer le brouillon</button>
      </div>
    </div>
  );
}
