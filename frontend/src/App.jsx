import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ScrollToHash from './components/ScrollToHash/ScrollToHash';
import HomePage from './Pages/HomePage/HomePage';
import LoginPage from './Pages/LoginPage/LoginPage';
import SignUpPage from './Pages/SignUpPage/SignUpPage';
import DashboardPage from './Pages/DashboardPage/DashboardPage';
import ImportPage from './Pages/ImportPage/ImportPage';
import ProfilePage from './Pages/ProfilePage/ProfilePage';
import HistoryPage from './Pages/History/History';
import ResultsPage from './Pages/Results/Results';
import SimulatorPage from './Pages/SimulatorPage/SimulatorPage';
import ReportPage from './Pages/Report/Report';
import { dashboardPageTranslations } from './i18n/dashboardPages';
import { translations } from './i18n/translations';
import { apiRequest, getAuthToken } from './services/api';
import './App.css';

function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    if (!getAuthToken()) {
      setStatus('unauthenticated');
      return () => { active = false; };
    }

    apiRequest('/auth/me')
      .then(() => active && setStatus('authenticated'))
      .catch(() => active && setStatus('unauthenticated'));

    return () => { active = false; };
  }, []);

  if (status === 'loading') return null;
  if (status === 'unauthenticated') return <Navigate to="/connexion" replace />;
  return children;
}

export default function App() {
  const [lang, setLangState] = useState(
    () => window.localStorage.getItem('carbonloop-language') === 'en' ? 'en' : 'fr',
  );
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [sidebarFocused, setSidebarFocused] = useState(false);
  const setLang = (nextLang) => {
    window.localStorage.setItem('carbonloop-language', nextLang);
    setLangState(nextLang);
  };
  const shared = { t: translations[lang], lang, onLangChange: setLang };
  const dashboardShared = {
    lang,
    onLangChange: setLang,
    sidebarExpanded: sidebarExpanded || sidebarHovered || sidebarFocused,
    onSidebarToggle: () => setSidebarExpanded((expanded) => !expanded),
    onSidebarHoverChange: setSidebarHovered,
    onSidebarFocusChange: setSidebarFocused,
    copy: dashboardPageTranslations[lang],
  };

  return (
    <div className="app">
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<HomePage {...shared} />} />
        <Route path="/connexion" element={<LoginPage {...shared} />} />
        <Route path="/inscription" element={<SignUpPage {...shared} />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage {...dashboardShared} /></ProtectedRoute>} />
        <Route path="/import" element={<ProtectedRoute><ImportPage {...dashboardShared} /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage {...dashboardShared} /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><HistoryPage {...dashboardShared} /></ProtectedRoute>} />
        <Route path="/results" element={<ProtectedRoute><ResultsPage {...dashboardShared} /></ProtectedRoute>} />
        <Route path="/simulator" element={<ProtectedRoute><SimulatorPage {...dashboardShared} /></ProtectedRoute>} />
        <Route path="/report" element={<ProtectedRoute><ReportPage {...dashboardShared} /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
