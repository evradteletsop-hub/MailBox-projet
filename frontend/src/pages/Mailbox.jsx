import { useCallback, useEffect, useState } from 'react';
import { NavLink, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import Avatar from '../components/Avatar';
import Compose from '../components/Compose';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import Row from '../components/Row';
// import { ThemeSwitch } from '../components/Theme';
import { fmtDate } from '../utils';

const FOLDERS = [
  { slug: 'reception', api: 'inbox', label: 'Boîte de réception', icon: 'inbox', ph: 'Rechercher par mot clé, expéditeur ou objet…' },
  { slug: 'favoris', api: 'starred', label: 'Favoris', icon: 'star', ph: 'Rechercher dans les favoris…' },
  { slug: 'envoyes', api: 'sent', label: 'Messages envoyés', icon: 'send', ph: 'Rechercher dans les messages envoyés…' },
  { slug: 'brouillons', api: 'drafts', label: 'Brouillons', icon: 'file', ph: 'Rechercher dans les brouillons…' },
  { slug: 'archives', api: 'archive', label: 'Archives', icon: 'archive', ph: 'Rechercher dans les archives…' },
  { slug: 'corbeille', api: 'trash', label: 'Corbeille', icon: 'trash', ph: 'Rechercher dans la corbeille…' },
];
const FILTERS = [['', 'Tous'], ['unread', 'Non lus'], ['starred', 'Favoris'], ['pinned', 'Épinglés']];
const SORTS = [['recent', 'Plus récents'], ['old', 'Plus anciens'], ['sender', 'Expéditeur (A–Z)'], ['unread', "Non lus d'abord"]];

export default function Mailbox() {
  const { folder: slug, id } = useParams();
  const { user, logout } = useAuth();
  const loc = useLocation();
  const [sp, setSp] = useSearchParams();
  const f = FOLDERS.find((x) => x.slug === slug);
  const q = sp.get('q') || '';
  const filter = sp.get('filter') || '';
  const sort = sp.get('sort') || 'recent';

  const [counts, setCounts] = useState({ nonLus: 0, brouillons: 0, favoris: 0 });
  const [tick, setTick] = useState(0);
  const [menu, setMenu] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [compose, setCompose] = useState(null);
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState(q);

  const refresh = useCallback(() => setTick((t) => t + 1), []);
  const notify = useCallback((msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); }, []);
  const openCompose = (init = {}) => setCompose({ key: Date.now(), id: null, to: '', subject: '', body: '', ...init });
  const setParam = (k, v) => setSp((prev) => { const n = new URLSearchParams(prev); v ? n.set(k, v) : n.delete(k); return n; }, { replace: true });

  // Actualisation périodique : permet de recevoir les nouveaux messages
  useEffect(() => { const t = setInterval(refresh, 20000); return () => clearInterval(t); }, [refresh]);
  useEffect(() => { api('/messages/counts').then(setCounts).catch(() => {}); }, [tick]);
  useEffect(() => { setSearch(new URLSearchParams(window.location.search).get('q') || ''); }, [slug]);
  useEffect(() => {
    const t = setTimeout(() => { if (search !== q) setParam('q', search); }, 300);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line

  if (!f) return <Navigate to="/app/reception" replace />;

  const badge = (s) => (s === 'reception' ? counts.nonLus : s === 'favoris' ? counts.favoris : s === 'brouillons' ? counts.brouillons : 0);

  return (
    <div className={'app' + (id ? ' has-id' : '')}>
      {menu && <div className="scrimm" onClick={() => setMenu(false)} />}
      <aside className={'side' + (menu ? ' open' : '')}>
        <Logo to="/app/reception" />
        <button className="btn-new" onClick={() => { openCompose(); setMenu(false); }}><Icon name="plus" size={18} />Nouveau message</button>
        <nav className="nav">
          {FOLDERS.map((x) => (
            <NavLink key={x.slug} to={`/app/${x.slug}`} onClick={() => setMenu(false)} className={({ isActive }) => 'ni' + (isActive ? ' on' : '')}>
              <Icon name={x.icon} size={19} /><span>{x.label}</span>{badge(x.slug) > 0 && <em>{badge(x.slug)}</em>}
            </NavLink>
          ))}
        </nav>
        {/* <ThemeSwitch /> */}
        <div className="me"><Avatar name={user.nom} size={38} /><div><b>{user.nom}</b><small>{user.email}</small></div></div>
        <button className="btn-out" onClick={logout}><Icon name="logout" size={17} />Déconnexion</button>
      </aside>

      <section className="listc">
        <div className="lh">
          <div className="srow">
            <button className="burger" onClick={() => setMenu(true)} aria-label="Menu"><Icon name="menu" size={21} /></button>
            <div className="search"><Icon name="search" size={17} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={f.ph} />
              {search && <button className="clr" onClick={() => setSearch('')} aria-label="Effacer"><Icon name="x" size={15} /></button>}
            </div>
          </div>
          {slug === 'archives' && (
            <button className="tgl" onClick={() => setParam('filter', filter === 'starred' ? '' : 'starred')}>
              <span className={'sw' + (filter === 'starred' ? ' on' : '')} />Rechercher dans les favoris <Icon name="star" size={14} />
            </button>
          )}
          <div className="chips">
            {FILTERS.map(([k, l]) => (
              <button key={k} className={'chip' + (filter === k ? ' on' : '')} onClick={() => setParam('filter', k)}>
                {l}{k === 'unread' && counts.nonLus > 0 && <i>{counts.nonLus}</i>}
              </button>
            ))}
            <button className="sortb" onClick={() => setSortOpen(!sortOpen)} title="Trier"><Icon name="sort" size={15} /><Icon name="down" size={13} /></button>
          </div>
        </div>
        {sortOpen && (
          <>
            <div className="clickaway" onClick={() => setSortOpen(false)} />
            <div className="menu">
              <small>TRIER PAR</small>
              {SORTS.map(([k, l]) => (
                <button key={k} className={sort === k ? 'on' : ''} onClick={() => { setParam('sort', k === 'recent' ? '' : k); setSortOpen(false); }}>
                  {sort === k ? <Icon name="check" size={15} /> : <span style={{ width: 15 }} />}{l}
                </button>
              ))}
            </div>
          </>
        )}
        <List key={slug} f={f} q={q} filter={filter} sort={sort} tick={tick} id={id} search={loc.search}
          refresh={refresh} notify={notify} openCompose={openCompose} />
      </section>

      {id
        ? <MessageView key={id} id={id} f={f} search={loc.search} refresh={refresh} notify={notify} openCompose={openCompose} />
        : <section className="view noview"><Icon name="mail" size={44} /><p>Sélectionnez un message pour le lire</p></section>}

      {compose && <>
        <div className="scrim" onClick={() => {}} />
        <Compose key={compose.key} init={compose} onClose={() => { setCompose(null); refresh(); }} onSent={() => notify('Message envoyé')} />
      </>}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function List({ f, q, filter, sort, tick, id, search, refresh, notify, openCompose }) {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');
  const nav = useNavigate();
  const trash = f.slug === 'corbeille';

  useEffect(() => {
    let ok = true;
    const p = new URLSearchParams({ folder: f.api, sort });
    if (q) p.set('q', q);
    if (filter) p.set('filter', filter);
    api('/messages?' + p).then((d) => ok && (setItems(d), setErr(''))).catch((e) => ok && setErr(e.message));
    return () => { ok = false; };
  }, [f.api, q, filter, sort, tick]);

  const act = (p, msg) => p.then(() => { if (msg) notify(msg); refresh(); }).catch((e) => notify(e.message));
  const patch = (m, ch) => act(api('/messages/' + m.id, { method: 'PATCH', body: ch }));
  const open = (m) => {
    if (m.dossier === 'draft' && !m.supprime_le) return openCompose({ id: m.id, to: m.recipient_email, subject: m.objet, body: m.contenu });
    nav(`/app/${f.slug}/${m.id}${search}`);
  };
  const purge = (m) => confirm('Supprimer définitivement ce message ?') && act(api('/messages/' + m.id, { method: 'DELETE' }), 'Message supprimé définitivement');
  const empty = () => confirm('Vider la corbeille ? Cette action est définitive.') && act(api('/messages/trash/all', { method: 'DELETE' }), 'Corbeille vidée');

  const btn = (icon, title, fn, on) => <button className={'ibtn' + (on ? ' on' : '')} title={title} onClick={fn}><Icon name={icon} size={16} /></button>;
  const actions = (m) => trash ? (
    <>{btn('undo', 'Restaurer', () => act(api(`/messages/${m.id}/restaurer`, { method: 'PUT' }), 'Message restauré'))}{btn('trash', 'Supprimer définitivement', () => purge(m))}</>
  ) : (
    <>
      {btn('star', m.favori ? 'Retirer des favoris' : 'Ajouter aux favoris', () => patch(m, { favori: !m.favori }), m.favori)}
      {btn('pin', m.epingle ? 'Désépingler' : 'Épingler', () => patch(m, { epingle: !m.epingle }), m.epingle)}
      {btn(m.archive ? 'undo' : 'archive', m.archive ? 'Désarchiver' : 'Archiver', () => act(api('/messages/' + m.id, { method: 'PATCH', body: { archive: !m.archive } }), m.archive ? 'Message désarchivé' : 'Message archivé'))}
      {btn('trash', 'Supprimer', () => act(api(`/messages/${m.id}/corbeille`, { method: 'PUT' }), 'Message placé dans la corbeille'))}
    </>
  );

  const line = (m) => <Row key={m.id} m={m} selected={String(m.id) === id} onOpen={() => open(m)} actions={actions(m)} />;
  const pinned = (items || []).filter((m) => m.epingle);
  const rest = (items || []).filter((m) => !m.epingle);
  const unread = (items || []).filter((m) => m.dossier === 'inbox' && !m.lu).length;

  let body = null;
  if (items?.length) {
    if (filter === 'unread') body = <><div className="sec">NON LUS<span>{items.length}</span></div>{items.map(line)}</>;
    else if (pinned.length && filter !== 'pinned' && !trash)
      body = <><div className="sec">ÉPINGLÉS<span>{pinned.length}</span></div>{pinned.map(line)}{rest.length > 0 && <div className="sec">MESSAGES RÉCENTS</div>}{rest.map(line)}</>;
    else body = items.map(line);
  }

  return (
    <>
      {trash && <div className="note"><Icon name="trash" size={15} />Les messages sont supprimés définitivement après 30 jours.</div>}
      {f.slug === 'reception' && !q && !filter && items && <div className="count">{items.length} message{items.length > 1 ? 's' : ''} · {unread} non lu{unread > 1 ? 's' : ''}</div>}
      {q && <div className="count">Résultats pour « {q} » : {items ? items.length : '…'}</div>}
      <div className="rows">
        {err && <div className="error" style={{ margin: 16 }}>{err}</div>}
        {items && !items.length && <div className="empty">{q || filter ? 'Aucun message ne correspond à votre recherche.' : 'Aucun message ici pour le moment.'}</div>}
        {body}
      </div>
      {trash && items?.length > 0 && <div className="lfoot"><button className="rbtn full" onClick={empty}><Icon name="trash" size={17} />Vider la corbeille</button></div>}
    </>
  );
}

function MessageView({ id, f, search, refresh, notify, openCompose }) {
  const nav = useNavigate();
  const [m, setM] = useState(null);
  const [err, setErr] = useState('');
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const back = `/app/${f.slug}${search}`;

  useEffect(() => {
    api('/messages/' + id).then((d) => { setM(d); refresh(); }).catch((e) => setErr(e.message));
  }, [id]); // eslint-disable-line

  const backBtn = <button className="tbtn" onClick={() => nav(back)} title="Retour" aria-label="Retour"><Icon name="back" size={17} /></button>;
  if (err) return <section className="view"><div className="tb">{backBtn}</div><div className="error" style={{ margin: 24 }}>{err}</div></section>;
  if (!m) return <section className="view"><div className="tb">{backBtn}</div><p className="muted" style={{ padding: 30 }}>Chargement…</p></section>;

  const received = m.dossier === 'inbox';
  const other = received ? m.expediteur_email : m.recipient_email;
  const re = /^re\s?:/i.test(m.objet) ? m.objet : 'Re : ' + m.objet;
  const quote = `\n\n— Le ${fmtDate(m.date_envoi, true)}, ${m.expediteur_nom} a écrit :\n` + m.contenu.split('\n').map((l) => '> ' + l).join('\n');

  const leave = (p, msg) => p.then(() => { notify(msg); refresh(); nav(back); }).catch((e) => notify(e.message));
  const toggle = (k) => api('/messages/' + m.id, { method: 'PATCH', body: { [k]: !m[k] } })
    .then(() => { setM({ ...m, [k]: m[k] ? 0 : 1 }); refresh(); }).catch((e) => notify(e.message));
  const quick = async () => {
    if (!reply.trim()) return;
    setBusy(true);
    try { await api('/messages', { method: 'POST', body: { to: other, subject: re, body: reply } }); setReply(''); notify('Réponse envoyée'); refresh(); }
    catch (e) { notify(e.message); }
    setBusy(false);
  };

  return (
    <section className="view">
      {m.supprime_le ? (
        <div className="tb">
          {backBtn}
          <button className="gtn" onClick={() => leave(api(`/messages/${m.id}/restaurer`, { method: 'PUT' }), 'Message restauré')}><Icon name="undo" size={17} />Restaurer vers la boîte de réception</button>
          <button className="rbtn push" onClick={() => confirm('Supprimer définitivement ce message ?') && leave(api('/messages/' + m.id, { method: 'DELETE' }), 'Message supprimé définitivement')}><Icon name="trash" size={17} />Supprimer définitivement</button>
        </div>
      ) : (
        <div className="tb">
          {backBtn}<span className="sepv" />
          <button className="tbtn bd" onClick={() => openCompose({ to: other, subject: re, body: quote })}><Icon name="reply" size={17} />Répondre</button>
          <button className="tbtn bd" onClick={() => openCompose({ subject: 'Tr : ' + m.objet, body: `\n\n---------- Message transféré ----------\nDe : ${m.expediteur_nom} <${m.expediteur_email}>\nDate : ${fmtDate(m.date_envoi, true)}\nObjet : ${m.objet}\n\n${m.contenu}` })}><Icon name="forward" size={17} />Transférer</button>
          <span className="sepv" />
          <button className={'tbtn' + (m.epingle ? ' act' : '')} title={m.epingle ? 'Désépingler' : 'Épingler'} onClick={() => toggle('epingle')}><Icon name="pin" size={17} /></button>
          <button className={'tbtn' + (m.favori ? ' fav' : '')} title={m.favori ? 'Retirer des favoris' : 'Ajouter aux favoris'} onClick={() => toggle('favori')}><Icon name="star" size={17} /></button>
          <button className="tbtn" title={m.archive ? 'Désarchiver' : 'Archiver'} onClick={() => leave(api('/messages/' + m.id, { method: 'PATCH', body: { archive: !m.archive } }), m.archive ? 'Message désarchivé' : 'Message archivé')}><Icon name={m.archive ? 'undo' : 'archive'} size={17} /></button>
          <button className="tbtn red" onClick={() => leave(api(`/messages/${m.id}/corbeille`, { method: 'PUT' }), 'Message placé dans la corbeille')}><Icon name="trash" size={17} /><span>Supprimer</span></button>
        </div>
      )}
      <div className="vbody">
        <h1>{m.objet || '(Sans objet)'}</h1>
        <div className="snd">
          <Avatar name={m.expediteur_nom} size={46} />
          <div><b>{m.expediteur_nom}</b><small>{m.expediteur_email} → {m.recipient_email || '—'}</small></div>
          <time>{m.supprime_le ? `Supprimé le ${fmtDate(m.supprime_le)}` : fmtDate(m.date_envoi, true)}</time>
        </div>
        <article className="txt">{m.contenu}</article>
      </div>
      {received && !m.supprime_le && (
        <div className="reply">
          <input value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && quick()} placeholder={`Répondre à ${m.expediteur_nom}…`} />
          <button className="sendb" onClick={quick} disabled={busy || !reply.trim()} aria-label="Envoyer"><Icon name="send" size={17} /></button>
        </div>
      )}
    </section>
  );
}
