import { useState } from 'react';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import InputField from '../InputField/InputField';
import Button from '../Button/Button';
import './LoginCard.css';

export default function LoginCard({ t, onSubmit }) {
  const [form, setForm] = useState({ email: '', password: '', remember: false });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(form); // TODO: appeler l'API /auth/login
  };

  return (
    <section className="login-card">
      <h2 className="login-card__title">{t.login.title}</h2>
      <p className="login-card__subtitle">{t.login.subtitle}</p>

      <form className="login-card__form" onSubmit={handleSubmit}>
        <InputField
          icon={Mail}
          type="email"
          name="email"
          placeholder={t.login.email}
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />
        <InputField
          icon={Lock}
          type="password"
          name="password"
          placeholder={t.login.password}
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          showLabel={t.login.showPassword}
          hideLabel={t.login.hidePassword}
          required
        />

        <div className="login-card__row">
          <label className="login-card__remember">
            <input
              type="checkbox"
              name="remember"
              checked={form.remember}
              onChange={handleChange}
            />
            <span>{t.login.remember}</span>
          </label>
          <a href="#forgot" className="login-card__link">
            {t.login.forgot}
          </a>
        </div>

        <Button type="submit" size="lg" fullWidth>
          {t.login.submit}
          <ArrowRight size={22} />
        </Button>
      </form>

      <div className="login-card__divider">
        <span>{t.login.or}</span>
      </div>

      <p className="login-card__signup">
        {t.login.noAccount}{' '}
        <a href="#signup" className="login-card__link">
          {t.login.signup}
        </a>
      </p>
    </section>
  );
}
