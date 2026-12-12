import emblem from '../../assets/Emblème CarbonLoop.svg';
import './HeroBanner.css';

export default function HeroBanner({ t }) {
  return (
    <section className="hero-banner" id="accueil">
      <div className="hero-banner__card">
        <h1 className="hero-banner__title">
          {t.hero.title1}
          <br />
          <span className="hero-banner__accent">{t.hero.title2}</span>
        </h1>

        <div className="hero-banner__divider" aria-hidden="true">
          <span />
          <img src={emblem} alt="" />
          <span />
        </div>

        <p className="hero-banner__subtitle">
          {t.hero.subtitle1}
          <br />
          {t.hero.subtitle2}
        </p>
      </div>
    </section>
  );
}
