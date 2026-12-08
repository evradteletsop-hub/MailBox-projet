import { avatarStyle, initials } from '../utils';

export default function Avatar({ name, size = 40 }) {
  return (
    <div className="av" style={{ width: size, height: size, fontSize: Math.round(size * 0.36), ...avatarStyle(name) }}>
      {initials(name)}
    </div>
  );
}
