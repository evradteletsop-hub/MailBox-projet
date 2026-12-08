import Avatar from './Avatar';
import Icon from './Icon';
import { counterpart, fmtDate } from '../utils';

// Ligne de message (liste et aperçu de la page d'accueil)
export default function Row({ m, selected, onOpen, actions, timeLabel }) {
  const who = counterpart(m);
  const unread = m.dossier === 'inbox' && !m.lu;
  return (
    <div className={'row' + (unread ? ' unread' : '') + (selected ? ' sel' : '')} onClick={onOpen}>
      <span className={'dot' + (unread ? '' : ' no')} />
      <Avatar name={who} size={42} />
      <div className="rb">
        <div className="r1">
          <b>{who}</b>
          <span className="meta">
            {!!m.epingle && <Icon name="pin" size={14} className="pin" />}
            {!!m.favori && <Icon name="star" size={14} className="star" />}
            <time>{timeLabel || fmtDate(m.date_envoi)}</time>
          </span>
          {actions && <span className="racts" onClick={(e) => e.stopPropagation()}>{actions}</span>}
        </div>
        <div className="r2"><b>{m.objet || '(Sans objet)'}</b> · {m.contenu.replace(/\s+/g, ' ').slice(0, 110)}</div>
      </div>
    </div>
  );
}
