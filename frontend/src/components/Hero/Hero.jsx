export default function Hero({ t }) {
  return (
    <section className="lp-slogan">
      <h1>
        {t.hero.title1}
        <span>{t.hero.title2}</span>
      </h1>
      <p>
        {t.hero.subtitle1}
        <br />
        {t.hero.subtitle2}
      </p>
    </section>
  );
}
