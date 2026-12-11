import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Button from '../../components/Button/Button';
import Navbar from '../../components/Navbar/Navbar';
import '../LoginPage/LoginPage.css';
import './SignUpPage.css';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

const FALLBACK_SECTORS = [
  { id: 1, name: 'Ciment' },
  { id: 2, name: 'Acier et métallurgie' },
  { id: 3, name: 'Chimie' },
  { id: 4, name: 'Agroalimentaire' },
  { id: 5, name: 'Énergie' },
];

const FIELD_ICONS = {
  company: (
    <>
      <path d="M4 21V5l8-2v18M12 9l8 2v10M2 21h20M8 8v.01M8 12v.01M8 16v.01" />
    </>
  ),
  plant: (
    <>
      <path d="M3 21V10l6 3V10l6 3V6h3v15zM7 17h2M12 17h2" />
    </>
  ),
  sector: (
    <>
      <path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5" />
    </>
  ),
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),
};

function FieldIcon({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function FormField({ icon, children }) {
  return (
    <div className="input-field signup-field">
      <FieldIcon>{FIELD_ICONS[icon]}</FieldIcon>
      {children}
    </div>
  );
}

export default function SignUpPage({ t, lang, onLangChange }) {
  const [sectors, setSectors] = useState([]);
  const [sectorsLoading, setSectorsLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [sending, setSending] = useState(false);
  const copy = t.register;

  useEffect(() => {
    let active = true;

    fetch(`${API}/api/sectors`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load sectors');
        }
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Invalid sectors response');
        }
        if (active) {
          setSectors(data);
        }
      })
      .catch(() => {
        if (active) {
          setSectors(FALLBACK_SECTORS);
        }
      })
      .finally(() => {
        if (active) {
          setSectorsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const password = String(formData.get('password') ?? '');
    const confirmPassword = String(formData.get('confirmPassword') ?? '');
    const sectorId = String(formData.get('sectorId') ?? '');

    if (!sectorId) {
      setStatus({ type: 'error', msg: copy.invalidSector });
      return;
    }
    if (password.length < 8) {
      setStatus({ type: 'error', msg: copy.passwordTooShort });
      return;
    }
    if (password !== confirmPassword) {
      setStatus({ type: 'error', msg: copy.passwordMismatch });
      return;
    }

    const payload = {
      companyName: String(formData.get('companyName') ?? '').trim(),
      plantName: String(formData.get('plantName') ?? '').trim(),
      sectorId: Number(sectorId),
      email: String(formData.get('email') ?? '').trim(),
      password,
      confirmPassword,
    };

    setSending(true);
    setStatus({ type: '', msg: '' });

    try {
      const response = await fetch(`${API}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(body?.message || copy.requestFailed);
      }

      setStatus({ type: 'ok', msg: copy.success });
      form.reset();
      setVisible(false);
    } catch (error) {
      setStatus({
        type: 'error',
        msg:
          error instanceof TypeError
            ? copy.requestFailed
            : error instanceof Error
              ? error.message
              : copy.requestFailed,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="login-page">
      <Navbar t={t} lang={lang} onLangChange={onLangChange} tone="sage" />
      <main className="signup-page__hero">
        <section className="login-card signup-card">
          <h1 className="login-card__title">{copy.title}</h1>
          <p className="login-card__subtitle">{copy.subtitle}</p>

          <form onSubmit={handleSubmit} className="signup-grid">
            <FormField icon="company">
              <input
                className="input-field__input"
                name="companyName"
                placeholder={copy.company}
                aria-label={copy.company}
                autoComplete="organization"
                required
              />
            </FormField>
            <FormField icon="plant">
              <input
                className="input-field__input"
                name="plantName"
                placeholder={copy.plant}
                aria-label={copy.plant}
                required
              />
            </FormField>
            <div className="signup-grid__full">
              <FormField icon="sector">
                <select
                  className="input-field__input"
                  name="sectorId"
                  aria-label={copy.sector}
                  defaultValue=""
                  required
                  disabled={sectorsLoading}
                >
                  <option value="" disabled>
                    {sectorsLoading ? copy.loadingSectors : copy.sector}
                  </option>
                  {sectors.map((sector) => (
                    <option key={sector.id} value={sector.id}>
                      {sector.name ?? sector.label}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="signup-grid__full">
              <FormField icon="email">
                <input
                  className="input-field__input"
                  type="email"
                  name="email"
                  placeholder={copy.email}
                  aria-label={copy.email}
                  autoComplete="email"
                  required
                />
              </FormField>
            </div>
            <FormField icon="lock">
              <input
                className="input-field__input"
                type={visible ? 'text' : 'password'}
                name="password"
                placeholder={copy.password}
                aria-label={copy.password}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </FormField>
            <FormField icon="lock">
              <input
                className="input-field__input"
                type={visible ? 'text' : 'password'}
                name="confirmPassword"
                placeholder={copy.confirmPassword}
                aria-label={copy.confirmPassword}
                autoComplete="new-password"
                minLength={8}
                required
              />
              <button
                type="button"
                className="input-field__toggle"
                onClick={() => setVisible((current) => !current)}
                aria-label={visible ? copy.hidePassword : copy.showPassword}
              >
                {visible ? <Eye size={21} /> : <EyeOff size={21} />}
              </button>
            </FormField>

            {status.msg && (
              <p
                className={`signup-status signup-grid__full ${status.type}`}
                role={status.type === 'error' ? 'alert' : 'status'}
              >
                {status.msg}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              fullWidth
              disabled={sending || sectorsLoading}
            >
              {sending ? copy.submitting : t.nav.signup}
            </Button>
          </form>

          <p className="login-card__signup signup-card__login">
            {copy.hasAccount} <Link to="/connexion">{t.nav.login}</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
