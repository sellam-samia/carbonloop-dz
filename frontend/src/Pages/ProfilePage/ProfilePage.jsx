import { useEffect, useState } from "react";
import "../DashboardPage/DashboardPage.css"; // header + sidebar (.dash, .d-top, .d-side...)
import { apiRequest } from "../../services/api";
import "./ProfilePage.css";

const INITIAL = {
  company: "",
  plant: "",
  email: "",
  sector: "",
  lang: "fr",
  gasPrice: "",
  elecPrice: "",
  preheaterTemp: "",
  coolerTemp: "",
  humidity: "",
  createdAt: "",
};

const SECTORS = ["Cimenterie", "Sidérurgie", "Industrie chimique", "Agroalimentaire"];
const LANGS = [
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
];

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("fr-FR");
}

function mapCompanyToProfile(company) {
  return {
    company: company.name ?? "",
    plant: company.plantName ?? "",
    email: company.email ?? "",
    sector: company.sector?.name ?? "",
    lang: company.language ?? "fr",
    gasPrice: String(company.gasPriceDa ?? ""),
    elecPrice: String(company.elecPriceDa ?? ""),
    preheaterTemp: String(company.preheaterTemp ?? ""),
    coolerTemp: String(company.coolerTemp ?? ""),
    humidity: String(company.moisturePct ?? ""),
    createdAt: formatDate(company.createdAt),
  };
}

const P = {
  home: "M3 11 12 3l9 8M5 9.500V21h14V9.500M10 21v-6h4v6",
  building: "M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2",
  upload: "M7 18a5 5 0 0 1-1-9.900A6 6 0 0 1 18 9a4 4 0 0 1 0 9M12 12v8m0-8-3 3m3-3 3 3",
  history: "M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3 2",
  chevron: "m6 9 6 6 6-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  pin: "M12 21s7-6.200 7-12a7 7 0 1 0-14 0c0 5.800 7 12 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
  db: "M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3zM4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  pencil: "M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4",
  chart: "M3 21V9l5 3V9l5 3V6h3v15zM3 21h18M18 3v3",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.200l2-1.500-2-3.400-2.300.9a7 7 0 0 0-2-1.200L14 3h-4l-.6 2.600a7 7 0 0 0-2 1.200l-2.300-.9-2 3.400 2 1.500a7 7 0 0 0 0 2.400l-2 1.500 2 3.400 2.300-.9a7 7 0 0 0 2 1.200L10 21h4l.6-2.600a7 7 0 0 0 2-1.200l2.300.9 2-3.400-2-1.500c.1-.4.100-.8.100-1.200z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.500 2.500 3.500 5.500 3.500 9s-1 6.500-3.500 9c-2.500-2.500-3.500-5.500-3.500-9S9.500 5.500 12 3z",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M12 14h2M16 14h2M8 17h2M12 17h2",
  flame: "M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.500 2-4.500 0 1.500 1 2.500 2 2.500 0-3-1-5 1-8z",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
  thermo: "M10 14.500V5a2 2 0 1 1 4 0v9.500a4 4 0 1 1-4 0zM12 9v8",
  drop: "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z",
};

const Ico = ({ n, size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[n]} />
  </svg>
);

/* Reusable field: label + icon + input / select */
function Field({ label, icon, name, value, onChange, disabled, error, type = "text", options, flag }) {
  return (
    <label className="pf-field">
      <span className="pf-label">
        {label} {onChange && !disabled && <em>*</em>}
      </span>
      <span className={`pf-box${error ? " err" : ""}${options ? " sel" : ""}`}>
        {flag ? <i className={`pf-flag ${flag}`} /> : <Ico n={icon} size={15} />}
        {options ? (
          <>
            <select name={name} value={value} onChange={onChange} disabled={disabled}>
              {options.map((o) =>
                typeof o === "string"
                  ? <option key={o} value={o}>{o}</option>
                  : <option key={o.code} value={o.code}>{o.label}</option>
              )}
            </select>
            <Ico n="chevron" size={14} />
          </>
        ) : (
          <input name={name} type={type} value={value} onChange={onChange} disabled={disabled} />
        )}
      </span>
      {error && <small className="pf-err">{error}</small>}
    </label>
  );
}

export default function ProfilePage() {
  const [lang, setLang] = useState("fr");
  const [saved, setSaved] = useState(INITIAL);
  const [form, setForm] = useState(INITIAL);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    let active = true;

    apiRequest("/company")
      .then((company) => {
        if (!active) return;
        const profile = mapCompanyToProfile(company);
        setSaved(profile);
        setForm(profile);
      })
      .catch((error) => {
        if (active) setLoadError(error instanceof Error ? error.message : "Impossible de charger le profil.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: "" }));
    setFeedback({ type: "", message: "" });
  };

  const validate = () => {
    const er = {};
    const required = ["company", "plant"];
    required.forEach((k) => { if (!String(form[k]).trim()) er[k] = "Champ obligatoire"; });
    const numericRanges = {
      gasPrice: [0.01, 100000],
      elecPrice: [0.01, 100000],
      preheaterTemp: [0, 2000],
      coolerTemp: [0, 2000],
      humidity: [0, 100],
    };
    Object.entries(numericRanges).forEach(([key, [min, max]]) => {
      const value = Number(form[key]);
      if (!String(form[key]).trim() || !Number.isFinite(value)) er[key] = "Nombre requis";
      else if (value < min || value > max) er[key] = "Valeur hors limites";
    });
    return er;
  };

  const toggleEdit = async () => {
    if (!editing) {
      setFeedback({ type: "", message: "" });
      setEditing(true);
      return;
    }
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    setSaving(true);
    setFeedback({ type: "", message: "" });
    try {
      const company = await apiRequest("/company", {
        method: "PUT",
        body: JSON.stringify({
          name: form.company.trim(),
          plantName: form.plant.trim(),
          gasPriceDa: Number(form.gasPrice),
          elecPriceDa: Number(form.elecPrice),
          preheaterTemp: Number(form.preheaterTemp),
          coolerTemp: Number(form.coolerTemp),
          moisturePct: Number(form.humidity),
          language: form.lang,
        }),
      });
      const profile = mapCompanyToProfile(company);
      setSaved(profile);
      setForm(profile);
      setEditing(false);
      setFeedback({ type: "success", message: "Profil enregistré." });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Impossible d’enregistrer le profil.",
      });
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    setForm(saved);
    setErrors({});
    setFeedback({ type: "", message: "" });
    setEditing(false);
  };

  const f = (name, extra = {}) => ({
    name, value: form[name], disabled: !editing, error: errors[name],
    onChange: editing ? onChange : undefined, ...extra,
  });
  const sectorOptions = [...new Set([form.sector, ...SECTORS].filter(Boolean))];

  return (
    <div className="dash">
      <header className="d-top">
        <a className="d-logo" href="/">
          <svg viewBox="0 0 36 28" width="34" height="26" aria-hidden="true">
            <path d="M1 3c10 0 16 6 16 16v7C7 24 1 16 1 3z" fill="#238573" />
            <path d="M35 3c-10 0-16 6-16 16v7c10-2 16-10 16-23z" fill="#1d4e5a" />
          </svg>
          CARBONLOOP <span>DZ</span>
        </a>
        <nav className="d-crumb" aria-label="Breadcrumb">
          <Ico n="home" size={22} /> <span>Mon entreprise</span> <i>›</i> <strong>Profil de l’usine</strong>
        </nav>
        <div className="d-right">
          <div className="d-lang">
            {["en", "fr"].map((c) => (
              <button key={c} type="button" aria-pressed={lang === c} onClick={() => setLang(c)}>
                {c.toUpperCase()}
              </button>
            ))}
          </div>
          <button type="button" className="d-user" aria-label={saved.company || "Compte"}>
            <span className="d-avatar"><Ico n="user" size={20} /></span>
            <span className="d-user-name">{saved.company || "Compte"}</span>
            <Ico n="chevron" size={16} />
          </button>
        </div>
      </header>

      <div className="d-body">
        <aside className="d-side">
          <p className="d-group">ACCUEIL</p>
          <a className="d-link" href="/dashboard"><Ico n="home" size={22} />Tableau de bord</a>
          <a className="d-link on" href="/profile"><Ico n="building" size={22} />Profil</a>
          <p className="d-group">DONNÉES</p>
          <a className="d-link" href="/import"><Ico n="upload" size={22} />Importer des données</a>
          <a className="d-link" href="/history"><Ico n="history" size={22} />Historique</a>
        </aside>

        <main className="pf-main">
          <div className="pf-head">
            <h1>Profil de l’usine</h1>
            <p>Consultez et gérez les informations de votre entreprise et de votre site industriel.</p>
          </div>

          {(loading || loadError || feedback.message) && (
            <p className={`pf-feedback ${loadError || feedback.type === "error" ? "error" : feedback.type}`} role={loadError || feedback.type === "error" ? "alert" : "status"}>
              {loading ? "Chargement du profil…" : loadError || feedback.message}
            </p>
          )}

          <section className="pf-banner">
            <div className="pf-banner-info">
              <h2><Ico n="chart" size={20} />Aperçu de votre profil</h2>
              <ul>
                <li><Ico n="building" size={18} /><div><span>Entreprise</span><b>{saved.company}</b></div></li>
                <li><Ico n="pin" size={18} /><div><span>Usine</span><b>{saved.plant}</b></div></li>
                <li><Ico n="db" size={18} /><div><span>Secteur</span><b>{saved.sector}</b></div></li>
                <li><Ico n="mail" size={18} /><div><span>Email</span><b>{saved.email}</b></div></li>
              </ul>
            </div>
            <div className="pf-banner-actions">
              <button type="button" className="pf-edit" onClick={toggleEdit} disabled={loading || saving || Boolean(loadError)}>
                <Ico n="pencil" size={16} />
                {saving ? "Enregistrement…" : editing ? "Enregistrer" : "Modifier le profil"}
              </button>
              {editing && <button type="button" className="pf-cancel" onClick={cancel}>Annuler</button>}
            </div>
          </section>

          <div className="pf-grid">
            <div className="pf-col">
              <article className="pf-card">
                <h3><span className="pf-ic"><Ico n="building" size={16} /></span>Informations générales</h3>
                <div className="pf-two">
                  <Field label="Nom de l’entreprise" icon="building" {...f("company")} />
                  <Field label="Nom de l’usine" icon="pin" {...f("plant")} />
                  <Field label="Email professionnel" icon="mail" type="email" {...f("email", { disabled: true })} />
                  <Field label="Secteur d’activité" icon="chart" options={sectorOptions} {...f("sector", { disabled: true })} />
                </div>
              </article>

              <article className="pf-card">
                <h3><span className="pf-ic line"><Ico n="globe" size={18} /></span>Informations supplémentaires</h3>
                <div className="pf-one">
                  <Field label="Langue préférée" icon="globe" options={LANGS}
                    flag={form.lang === "fr" ? "fr" : undefined} {...f("lang")} />
                  <label className="pf-field">
                    <span className="pf-label">Date de création</span>
                    <span className="pf-box"><Ico n="calendar" size={15} /><input value={form.createdAt} disabled readOnly /></span>
                  </label>
                </div>
              </article>
            </div>

            <article className="pf-card pf-ind">
              <h3 className="center"><span className="pf-ic line"><Ico n="gear" size={20} /></span>Paramètres industriels</h3>
              <Field label="Prix du gaz (DA)" icon="flame" {...f("gasPrice")} />
              <Field label="Prix de l’électricité (DA)" icon="bolt" {...f("elecPrice")} />
              <Field label="Température du préchauffeur (°C)" icon="thermo" {...f("preheaterTemp")} />
              <Field label="Température du refroidisseur (°C)" icon="thermo" {...f("coolerTemp")} />
              <Field label="Taux d’humidité (%)" icon="drop" {...f("humidity")} />
            </article>
          </div>
        </main>
      </div>
    </div>
  );
}