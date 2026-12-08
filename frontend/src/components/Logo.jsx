import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function Logo({ size = 32, to = '/' }) {
  return (
    <Link to={to} className="logo">
      <span className="lm" style={{ width: size, height: size }}><Icon name="mail" size={Math.round(size * 0.58)} /></span>
      MailBoX
    </Link>
  );
}
