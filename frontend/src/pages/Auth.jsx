import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import { ThemeSwitch } from '../components/Theme';
import { STRENGTH_LABELS, strength } from '../utils';

function useSubmit(fn) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await fn(); } catch (x) { setErr(x.message); setBusy(false); }
  };
  return { err, busy, submit };
}

function Field({ icon, type = 'text', value, onChange, placeholder, autoFocus, minLength, secret }) {
  const [show, setShow] = useState(false);
  return (
    <div className="di">
      {icon && <Icon name={icon} size={17} />}
      <input type={secret && show ? 'text' : type} value={value} onChange={onChange} placeholder={placeholder}
        autoFocus={autoFocus} minLength={minLength} required />
      {secret && <button type="button" className="eye" onClick={() => setShow(!show)} aria-label="Afficher le mot de passe"><Icon name="eye" size={17} /></button>}
    </div>
  );
}

const FAKE = [
  ['Sophie Martin', 'Réunion de projet demain', { left: 70, top: 250, transform: 'rotate(-4deg)' }],
  ['Karim Diallo', 'Rapport mensuel', { left: 110, top: 560, transform: 'rotate(3deg)', opacity: 0.7 }],
  ['Léa Dubois', 'Photos du week-end', { right: 70, top: 300, transform: 'rotate(4deg)' }],
  ['Inès Bernard', 'Invitation anniversaire', { right: 120, top: 580, transform: 'rotate(-3deg)', opacity: 0.7 }],
];

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [info, setInfo] = useState('');
  const { err, busy, submit } = useSubmit(async () => { await login(f.email, f.password, remember); nav('/app/reception'); });
  return (
    <div className="lg">
      <div className="tp"><Logo /></div>
      {FAKE.map(([n, s, st]) => (
        <div key={n} className="fk" style={st} aria-hidden="true"><Avatar name={n} size={40} /><div><b>{n}</b><small>{s}</small></div></div>
      ))}
      <form className="gc" onSubmit={submit}>
        <div className="ic1"><Icon name="lock" size={24} /></div>
        <h2>Bon retour !</h2>
        <p className="s">Connectez-vous pour accéder à vos messages.</p>
        <label>Adresse e-mail</label>
        <Field icon="mail" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="vous@mailbox.com" autoFocus />
        <label>Mot de passe</label>
        <Field icon="lock" type="password" secret value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="••••••••" />
        <div className="row2">
          <label className="cbd"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /><i>{remember && <Icon name="check" size={12} />}</i>Rester connecté</label>
          <button type="button" className="link" onClick={() => setInfo("La réinitialisation du mot de passe n'est pas disponible dans cette version.")}>Mot de passe oublié ?</button>
        </div>
        {info && <div className="note2">{info}</div>}
        {err && <div className="error">{err}</div>}
        <button className="gbtn full" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
        <div className="or">ou</div>
        <Link to="/inscription" className="ghost2">Créer un compte</Link>
      </form>
    </div>
  );
}

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ nom: '', email: '', password: '', confirm: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const { err, busy, submit } = useSubmit(async () => { await register(f); nav('/app/reception'); });
  const st = strength(f.password);
  const feats = ['Boîte de réception claire, non lus en évidence', 'Favoris et épinglage des messages importants', 'Archives et corbeille avec restauration', 'Mode clair et mode sombre'];
  return (
    <div className="rg">
      <aside className="lp">
        <Logo size={34} />
        <h2>Une messagerie simple, pensée pour vous.</h2>
        <p className="s">Créez votre compte et retrouvez tous vos messages au même endroit.</p>
        <ul className="cl">{feats.map((t) => <li key={t}><span className="k"><Icon name="check" size={14} /></span>{t}</li>)}</ul>
        <div className="mc"><Avatar name="Équipe MailBoX" size={42} /><div><b>Bienvenue sur MailBoX</b><small>Votre boîte est prête. Écrivez votre premier message.</small></div></div>
      </aside>
      <main className="rp">
        <form className="fw" onSubmit={submit}>
          <div className="stp">NOUVEAU COMPTE</div>
          <h2>Créer un compte</h2>
          <p className="s">Rejoignez MailBoX en quelques secondes.</p>
          <div className="pvc">
            <Avatar name={f.nom.trim() || '?'} size={64} />
            <div><b>{f.nom.trim() || 'Votre nom'}</b><small>Votre avatar est généré à partir de votre nom, avec une couleur qui vous est propre.</small></div>
          </div>
          <label>Nom complet</label>
          <Field value={f.nom} onChange={set('nom')} placeholder="Evrad TELETSOP" autoFocus />
          <label>Adresse e-mail</label>
          <Field icon="mail" type="email" value={f.email} onChange={set('email')} placeholder="vous@mailbox.com" />
          <div className="two">
            <div><label>Mot de passe</label><Field icon="lock" type="password" secret minLength={8} value={f.password} onChange={set('password')} placeholder="8 caractères minimum" /></div>
            <div><label>Confirmer</label><Field icon="lock" type="password" value={f.confirm} onChange={set('confirm')} placeholder="••••••••" /></div>
          </div>
          <div className="str">{[1, 2, 3, 4].map((n) => <i key={n} className={n <= st ? 'on' : ''} />)}<span>{STRENGTH_LABELS[st]}</span></div>
          <label className="terms"><input type="checkbox" required />J'accepte les conditions d'utilisation</label>
          {err && <div className="error">{err}</div>}
          <button className="gbtn full" disabled={busy}>{busy ? 'Création…' : 'Créer mon compte'}</button>
          <p className="alt">Déjà inscrit ? <Link to="/connexion">Se connecter</Link></p>
        </form>
      </main>
    </div>
  );
}
