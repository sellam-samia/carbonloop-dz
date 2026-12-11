import { Link, useNavigate } from 'react-router-dom';
import Logo from '../Logo/Logo';
import LanguageSwitch from '../LanguageSwitch/LanguageSwitch';
import Button from '../Button/Button';
import './Navbar.css';

/** tone : 'white' (page connexion) | 'sage' (page d'accueil) */
export default function Navbar({ t, lang, onLangChange, tone = 'white' }) {
  const navigate = useNavigate();

  return (
    <header className={`navbar navbar--${tone}`}>
      <Logo />

      <nav className="navbar__links" aria-label="Navigation principale">
        <Link to="/">{t.nav.home}</Link>
        <Link to="/#apropos">{t.nav.about}</Link>
        <Link to="/#contact">{t.nav.contact}</Link>
      </nav>

      <div className="navbar__actions">
        <LanguageSwitch lang={lang} onChange={onLangChange} />
        <Button variant="outline" onClick={() => navigate('/connexion')}>
          {t.nav.login}
        </Button>
        <Button variant="primary" onClick={() => navigate('/inscription')}>
          {t.nav.signup}
        </Button>
      </div>
    </header>
  );
}
