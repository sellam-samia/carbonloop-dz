import { useState } from "react";
import AnalysisTabs from "../../components/AnalysisTabs.jsx";
import "../DashboardPage/DashboardPage.css"; // header + sidebar (.dash, .d-top, .d-side...)
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import SidebarToggle from "../../components/SidebarToggle.jsx";
import "./SimulatorPage.css";

const USER = "Imene Yaddaden";

// Demo data: replace with your backend / calculation engine
const BASE_CO2 = 567735;
const BASE_COST = 4375802;

const ACTIONS = [
  { id: "burners", co2: 9865, savings: 90000, invest: 9010 },
  { id: "insulation", co2: 4000, savings: 40000, invest: 60000 },
  { id: "fusion", co2: 3000, savings: 30000, invest: 25000 },
  { id: "drives", co2: 6000, savings: 62890, invest: 20000 },
  { id: "recovery", co2: 12000, savings: 120000, invest: 300000 },
];

function simulate(selected) {
  const picked = ACTIONS.filter((a) => selected.includes(a.id));
  const sum = (k) => picked.reduce((t, a) => t + a[k], 0);
  const savings = sum("savings");
  const invest = sum("invest");
  return {
    co2Before: BASE_CO2,
    co2After: Math.max(0, BASE_CO2 - sum("co2")),
    totalCost: BASE_COST - savings,
    savings,
    invest,
    payback: savings > 0 ? invest / savings : null,
  };
}

const DEFAULT_SELECTED = ["burners", "drives"];

const P = {
  home: "M3 11 12 3l9 8M5 9.500V21h14V9.500M10 21v-6h4v6",
  building: "M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2",
  upload: "M7 18a5 5 0 0 1-1-9.900A6 6 0 0 1 18 9a4 4 0 0 1 0 9M12 12v8m0-8-3 3m3-3 3 3",
  history: "M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3 2",
  chevron: "m6 9 6 6 6-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  clipboard: "M9 4h6v3H9zM7 5.500H5V21h14V5.500h-2M9 12h6M9 16h6",
  bars: "M5 20V10M12 20V4M19 20v-7M3 20h18",
  calc: "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
  leaf: "M5 19c0-8 5-13 15-14 0 10-5 15-13 15M5 19c2-5 5-8 9-10",
  coins: "M4 6c0-1.100 3.600-2 8-2s8 .9 8 2-3.600 2-8 2-8-.9-8-2zM4 6v4c0 1.100 3.600 2 8 2s8-.9 8-2V6M4 12v4c0 1.100 3.600 2 8 2s8-.9 8-2v-4",
  trend: "m3 17 6-6 4 4 8-8M15 7h6v6",
  money: "M12 3v18M16 7H10a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H8",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
};

const Ico = ({ n, size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[n]} />
  </svg>
);

export default function SimulatorPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle,
  onSidebarHoverChange, onSidebarFocusChange, copy,
}) {
  const shell = copy.shell;
  const t = copy.simulator;
  const locale = lang === "fr" ? "fr-FR" : "en-US";
  const formatNumber = (value, fractionDigits = 0) =>
    value.toLocaleString(locale, { maximumFractionDigits: fractionDigits });
  const [selected, setSelected] = useState(DEFAULT_SELECTED);
  const [result, setResult] = useState(() => simulate(DEFAULT_SELECTED));

  const toggle = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const calculate = () => {
    // TODO: connect the backend
    // const res = await fetch("/api/simulate", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ actions: selected }),
    // });
    // setResult(await res.json());
    setResult(simulate(selected));
  };

  return (
    <div className="dash">
      <header className="d-top">
        <div className="d-brand">
          <SidebarToggle expanded={sidebarExpanded} onToggle={onSidebarToggle} labels={shell} />
          <a className="d-logo" href="/">
            <svg viewBox="0 0 36 28" width="34" height="26" aria-hidden="true">
              <path d="M1 3c10 0 16 6 16 16v7C7 24 1 16 1 3z" fill="#238573" />
              <path d="M35 3c-10 0-16 6-16 16v7c10-2 16-10 16-23z" fill="#1d4e5a" />
            </svg>
            CARBONLOOP <span>DZ</span>
          </a>
        </div>
        <nav className="d-crumb" aria-label={shell.breadcrumb}>
          <Ico n="home" size={22} /> <span>{shell.company}</span> <i>›</i> <strong>{t.title}</strong>
        </nav>
        <div className="d-right">
          <div className="d-lang">
            {["en", "fr"].map((code) => (
              <button key={code} type="button" aria-pressed={lang === code} onClick={() => onLangChange(code)}>
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <button type="button" className="d-user" aria-label={USER}>
            <span className="d-avatar"><Ico n="user" size={20} /></span>
            <span className="d-user-name">{USER}</span>
            <Ico n="chevron" size={16} />
          </button>
        </div>
      </header>

      <div className={`d-body${sidebarExpanded ? " sidebar-expanded" : ""}`}>
        <DashboardSidebar
          active="simulator"
          labels={shell}
          onHoverChange={onSidebarHoverChange}
          onFocusChange={onSidebarFocusChange}
        />

        <main className="sm-main">
          <div className="sm-head">
            <h1>{t.title}</h1>
            <p>{t.description}</p>
          </div>

          <AnalysisTabs active="/simulator" labels={copy.analysisTabs} />

          <div className="sm-grid">
            {/* Actions */}
            <section className="sm-card sm-actions">
              <h2><span className="sm-ic"><Ico n="clipboard" size={18} /></span>{t.actionsTitle}</h2>
              <ul>
                {ACTIONS.map((a) => (
                  <li key={a.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={selected.includes(a.id)}
                        onChange={() => toggle(a.id)}
                      />
                      <span>{t.actions[a.id]} — {formatNumber(a.savings)} {t.currency}/{t.year}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <button type="button" className="sm-calc" onClick={calculate}>
                <Ico n="calc" size={20} />{t.calculate}
              </button>
            </section>

            {/* Overview / costs */}
            <section className="sm-card sm-overview">
              <h2><span className="sm-ic"><Ico n="bars" size={18} /></span>{t.overview}</h2>
              <table className="sm-table">
                <thead>
                  <tr><th /><th>{t.before}</th><th>{t.after}</th></tr>
                </thead>
                <tbody>
                  <tr>
                    <td><Ico n="leaf" size={20} />{t.emissions}</td>
                    <td className="c">{formatNumber(result.co2Before)} {t.co2Unit}</td>
                    <td className="c">{formatNumber(result.co2After)} {t.co2Unit}</td>
                  </tr>
                  <tr>
                    <td><Ico n="coins" size={20} />{t.totalCost}</td>
                    <td className="c" colSpan="2">{formatNumber(result.totalCost)} {t.currency}</td>
                  </tr>
                  <tr>
                    <td><Ico n="trend" size={20} />{t.savings}</td>
                    <td className="c" colSpan="2">{formatNumber(result.savings)} {t.currency}</td>
                  </tr>
                  <tr>
                    <td><Ico n="money" size={20} />{t.investment}</td>
                    <td className="c" colSpan="2">{formatNumber(result.invest)} {t.currency}</td>
                  </tr>
                  <tr>
                    <td><Ico n="clock" size={20} />{t.payback}</td>
                    <td className="c" colSpan="2">
                      {result.payback === null
                        ? "—"
                        : `${formatNumber(result.payback, 2)} ${result.payback === 1 ? t.year : t.years}`}
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className="sm-note">
                <Ico n="info" size={22} />
                {t.note}
              </p>
            </section>
          </div>

          <p className="sm-foot">
            <Ico n="info" size={16} />
            {t.footer}
          </p>
        </main>
      </div>
    </div>
  );
}