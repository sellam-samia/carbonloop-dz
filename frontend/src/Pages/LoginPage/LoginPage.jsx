import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Hero from '../../components/Hero/Hero';
import LoginCard from '../../components/LoginCard/LoginCard';
import { apiRequest, clearAuthToken, saveAuthToken } from '../../services/api';
import './LoginPage.css';

export default function LoginPage({ t, lang, onLangChange }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async ({ email, password, remember }) => {
    setError('');
    setLoading(true);
    clearAuthToken();
    try {
      const { token } = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      saveAuthToken(token, remember);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.login.requestFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Navbar t={t} lang={lang} onLangChange={onLangChange} tone="sage" />
      <main className="login-page__hero">
        <Hero t={t} />
        <LoginCard t={t} onSubmit={handleLogin} error={error} loading={loading} />
      </main>
    </div>
  );
}
