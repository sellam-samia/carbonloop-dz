import './LanguageSwitch.css';

export default function LanguageSwitch({ lang, onChange }) {
  return (
    <div className="lang-switch" role="group" aria-label="Langue">
      <button
        className={`lang-switch__btn ${lang === 'en' ? 'is-active' : ''}`}
        onClick={() => onChange('en')}
      >
        EN
      </button>
      <span className="lang-switch__sep" aria-hidden="true" />
      <button
        className={`lang-switch__btn ${lang === 'fr' ? 'is-active' : ''}`}
        onClick={() => onChange('fr')}
      >
        FR
      </button>
    </div>
  );
}
