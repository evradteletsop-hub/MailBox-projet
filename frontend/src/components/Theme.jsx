import { useTheme } from '../ThemeContext';
import Icon from './Icon';

// Sélecteur Clair / Sombre
export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="theme">
      <button type="button" className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}><Icon name="sun" size={15} />Clair</button>
      <button type="button" className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}><Icon name="moon" size={15} />Sombre</button>
    </div>
  );
}

// Bouton rond de bascule (page d'accueil)
export function ThemeBtn() {
  const { theme, setTheme } = useTheme();
  return (
    <button type="button" className="tg" title="Changer de thème" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
    </button>
  );
}
