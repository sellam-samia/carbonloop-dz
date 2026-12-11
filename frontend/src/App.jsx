import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ScrollToHash from './components/ScrollToHash/ScrollToHash';
import HomePage from './Pages/HomePage/HomePage';
import LoginPage from './Pages/LoginPage/LoginPage';
import SignUpPage from './Pages/SignUpPage/SignUpPage';
import DashboardPage from './Pages/DashboardPage/DashboardPage';
import ImportPage from './Pages/ImportPage/ImportPage';
import ProfilePage from './Pages/ProfilePage/ProfilePage';
import { translations } from './i18n/translations';
import './App.css';

export default function App() {
  const [lang, setLang] = useState('fr');
  const shared = { t: translations[lang], lang, onLangChange: setLang };

  return (
    <div className="app">
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<HomePage {...shared} />} />
        <Route path="/connexion" element={<LoginPage {...shared} />} />
        <Route path="/inscription" element={<SignUpPage {...shared} />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/import" element={<ImportPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
