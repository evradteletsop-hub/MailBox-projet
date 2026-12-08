import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import Row from '../components/Row';
import { ThemeBtn, ThemeSwitch } from '../components/Theme';

const DEMO = [
  { dossier: 'inbox', lu: 0, epingle: 1, favori: 0, expediteur_nom: 'Sophie Martin', objet: 'Réunion de projet demain', contenu: 'Je te confirme la réunion de demain à 10h…', t: '10:42', sel: true },
  { dossier: 'inbox', lu: 0, epingle: 0, favori: 0, expediteur_nom: 'Équipe MailBoX', objet: 'Bienvenue sur MailBoX', contenu: 'Merci de vous être inscrit. Découvrez comment…', t: '09:15' },
  { dossier: 'inbox', lu: 0, epingle: 0, favori: 1, expediteur_nom: 'Léa Dubois', objet: 'Photos du week-end', contenu: "Je t'envoie les photos de la sortie à la plage !", t: 'Hier' },
  { dossier: 'inbox', lu: 1, epingle: 0, favori: 0, expediteur_nom: 'Marc Okafor', objet: 'Facture novembre', contenu: 'Ci-joint la facture du mois de novembre.', t: '24 nov.' },
  { dossier: 'inbox', lu: 0, epingle: 0, favori: 0, expediteur_nom: 'Inès Bernard', objet: 'Invitation anniversaire', contenu: 'Tu es invité(e) à mon anniversaire samedi soir…', t: '22 nov.' },
];

// Aperçu statique de l'application (décoratif)
function Preview() {
  const nav = [['inbox', 'Boîte de réception', 4], ['star', 'Favoris', 3], ['send', 'Messages envoyés'], ['file', 'Brouillons', 2], ['archive', 'Archives'], ['trash', 'Corbeille']];
  return (
    <div className="pv" aria-hidden="true">
      <div className="app" style={{ pointerEvents: 'none' }}>
        <aside className="side">
          <div className="logo"><span className="lm" style={{ width: 32, height: 32 }}><Icon name="mail" size={18} /></span>MailBoX</div>
          <div className="btn-new"><Icon name="plus" size={18} />Nouveau message</div>
          <div className="nav">
            {nav.map(([i, l, n], k) => <div key={l} className={'ni' + (k === 0 ? ' on' : '')}><Icon name={i} size={19} /><span>{l}</span>{n && <em>{n}</em>}</div>)}
          </div>
        </aside>
        <section className="listc">
          <div className="lh">
            <div className="search"><Icon name="search" size={17} />Rechercher par mot clé, expéditeur ou objet…</div>
            <div className="chips"><span className="chip">Tous</span><span className="chip on">Non lus<i>4</i></span><span className="chip">Favoris</span><span className="chip">Épinglés</span></div>
          </div>
          <div className="rows">{DEMO.map((m) => <Row key={m.objet} m={m} selected={m.sel} timeLabel={m.t} />)}</div>
        </section>
        <section className="view">
          <div className="tb"><span className="tbtn bd"><Icon name="reply" size={17} />Répondre</span><span className="tbtn bd"><Icon name="forward" size={17} />Transférer</span></div>
          <div className="vbody"><h1>Réunion de projet demain</h1><div className="txt"><p>Bonjour Evrad,</p><p>Je te confirme la réunion de projet demain à 10h en salle B.</p><p>À demain, Sophie</p></div></div>
        </section>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="home">
      <header className="hnav">
        <Logo />
        <nav className="hlinks"><a href="#fonctionnalites">Fonctionnalités</a><a href="#securite">Sécurité</a><a href="#apercu">Aperçu</a></nav>
        <div className="hr">
          {/* <ThemeBtn /> */}
          {user ? <Link className="gbtn sm" to="/app/reception">Ouvrir ma boîte</Link> : (
            <>
              <Link className="hlogin" to="/connexion">Connexion</Link>
              <Link className="gbtn sm" to="/inscription">S'inscrire</Link>
            </>
          )}
        </div>
      </header>
      <section className="hc">
        <span className="badge"><Icon name="pin" size={14} />Nouveau : épinglage, favoris et archives</span>
        <h1>Tous vos messages, <span>enfin bien rangés.</span></h1>
        <p>Écrivez, triez, recherchez et retrouvez chaque message en quelques instants.</p>
        <div className="bt">
          <Link className="gbtn" to={user ? '/app/reception' : '/inscription'}>Commencer gratuitement <Icon name="arrow" size={17} /></Link>
          {!user && <Link className="ghost" to="/connexion">Se connecter</Link>}
        </div>
      </section>
      <section id="apercu" className="pvw">
        <Preview />
        <div className="fl f1"><div className="i"><Icon name="mail" size={17} /></div><div>4 messages non lus<small>Filtre en un clic</small></div></div>
        <div className="fl f2"><div className="i"><Icon name="archive" size={17} /></div><div>Archivé<small>Retrouvé en un instant</small></div></div>
        <div className="fl f3"><div className="i"><Icon name="pin" size={17} /></div><div>Épinglé en haut<small>Ne descend plus dans la pile</small></div></div>
      </section>
      {/* <section className="feat">
        <div id="fonctionnalites"><Icon name="zap" size={22} /><b>Rapide et intuitive</b><span>Boîte de réception claire, recherche instantanée, tri et filtres.</span></div>
        <div id="securite"><Icon name="shield" size={22} /><b>Sécurisée</b><span>Mots de passe chiffrés, sessions protégées, messages privés.</span></div>
        <div><Icon name="moon" size={22} /><b>Clair ou sombre</b><span>Choisissez le thème qui vous convient, il est mémorisé.</span><ThemeSwitch /></div>
      </section> */}
    </div>
  );
}
