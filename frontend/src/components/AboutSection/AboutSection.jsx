import './AboutSection.css';

export default function AboutSection({ t }) {
  return (
    <section className="about" id="apropos">
      <div className="about__inner">
        <h2 className="about__title">
          <span className="about__bar" aria-hidden="true" />
          {t.home.aboutTitle}
        </h2>
        <p className="about__text">{t.home.aboutText}</p>
      </div>
    </section>
  );
}
