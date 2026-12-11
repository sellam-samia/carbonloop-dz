import Navbar from '../../components/Navbar/Navbar';
import Hero from '../../components/Hero/Hero';
import LoginCard from '../../components/LoginCard/LoginCard';
import './LoginPage.css';

export default function LoginPage({ t, lang, onLangChange }) {
  const handleLogin = (credentials) => {
    console.log('Connexion :', credentials); // TODO: appeler l'API /auth/login
  };

  return (
    <div className="login-page">
      <Navbar t={t} lang={lang} onLangChange={onLangChange} tone="sage" />
      <main className="login-page__hero">
        <Hero t={t} />
        <LoginCard t={t} onSubmit={handleLogin} />
      </main>
    </div>
  );
}
