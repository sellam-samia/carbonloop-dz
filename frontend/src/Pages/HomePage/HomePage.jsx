import Navbar from '../../components/Navbar/Navbar';
import HeroBanner from '../../components/HeroBanner/HeroBanner';
import AboutSection from '../../components/AboutSection/AboutSection';
import Footer from '../../components/Footer/Footer';
import './HomePage.css';

export default function HomePage({ t, lang, onLangChange }) {
  return (
    <>
      <Navbar t={t} lang={lang} onLangChange={onLangChange} tone="sage" />
      <main className="home">
        <HeroBanner t={t} />
        <AboutSection t={t} />
      </main>
      <Footer t={t} />
    </>
  );
}
