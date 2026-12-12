import './AboutSection.css';

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const ICONS = {
  carbon: 'M5 19c0-8 5-13 15-14 0 10-5 15-13 15M5 19c2-5 5-8 9-10',
  energy: 'M13 2 4 14h7l-1 8 9-12h-7z',
  industry: 'M3 21V9l6 3V9l6 3V5h3v16zM3 21h18M7 17h.01M11 17h.01M15 17h.01',
};

// Used if the translations don't have `aboutItems` yet
const DEFAULT_ITEMS = [
  { icon: 'carbon', title: 'Carbone', text: 'Mieux maîtrisé' },
  { icon: 'energy', title: 'Énergie', text: 'Mieux optimisée' },
  { icon: 'industry', title: 'Industrie', text: 'Plus performante' },
];

const BRAND = 'CARBONLOOP DZ';

export default function AboutSection({ t }) {
  // Works whether aboutTitle is "À propos de" or "À propos de CarbonLoop DZ"
  const prefix = t.home.aboutTitle.replace(/carbonloop\s*dz/i, '').trim();
  const items = t.home.aboutItems ?? DEFAULT_ITEMS;

  return (
    <section className="about" id="apropos">
      <div className="about__inner">
        <h2 className="about__title">
          {prefix} <span className="about__brand">{BRAND}</span>
        </h2>
        <p className="about__text">{t.home.aboutText}</p>

        <ul className="about__features">
          {items.map((item) => (
            <li key={item.title} className="about__feature">
              <Icon d={ICONS[item.icon]} />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}