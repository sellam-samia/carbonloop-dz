import { useState } from "react";
import "../DashboardPage/DashboardPage.css"; // header + sidebar (.dash, .d-top, .d-side...)
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import SidebarToggle from "../../components/SidebarToggle.jsx";
import "./Results.css";

const USER = "Imene Yaddaden";

// Demo data: replace with the response of your analysis API
const FILE = { name: "cement_demo.csv", months: 38 };

const ANOMALIES = [
  { month: "2026-04", source: "gas", real: 12.3, excess: 1.2, alert: "burners" },
  { month: "2026-07", source: "electricity", real: 11, excess: null, alert: "compressedAir" },
  { month: "2026-10", source: "gas", real: 10, excess: null, alert: "insulation" },
];

const ACTIONS = [
  { name: "burners", co2: 5410, savings: 33.3, payback: 0.1 },
  { name: "insulation", co2: 4064, savings: 25, payback: 0.3 },
  { name: "drives", co2: 2705, savings: 24.6, payback: 1 },
];

const OPTIMIZATION = {
  co2: 3521,
  savings: 57.4,
  valid: 7,
  total: 32,
};

const WASTE_HEAT = [
  { icon: "bolt", key: "electricity", value: 21.6, sub: 2.8 },
  { icon: "leaf", key: "co2", value: 11890 },
  { icon: "coins", key: "savings", value: 108 },
  { icon: "doc", key: "investment", value: [749, 1124], sub: [6.9, 10.4] },
];

const P = {
  home: "M3 11 12 3l9 8M5 9.500V21h14V9.500M10 21v-6h4v6",
  building: "M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2",
  upload: "M7 18a5 5 0 0 1-1-9.900A6 6 0 0 1 18 9a4 4 0 0 1 0 9M12 12v8m0-8-3 3m3-3 3 3",
  history: "M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3 2",
  chevron: "m6 9 6 6 6-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  warn: "M12 3 2 20h20zM12 9.500v4.500M12 17h.01",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c.6.600 1 1.300 1 2.500h6c0-1.200.4-1.900 1-2.500A6 6 0 0 0 12 3z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.200l2-1.500-2-3.400-2.300.9a7 7 0 0 0-2-1.200L14 3h-4l-.6 2.600a7 7 0 0 0-2 1.200l-2.300-.9-2 3.400 2 1.500a7 7 0 0 0 0 2.400l-2 1.500 2 3.400 2.300-.9a7 7 0 0 0 2 1.200L10 21h4l.6-2.600a7 7 0 0 0 2-1.200l2.300.9 2-3.400-2-1.500c.1-.4.1-.8.1-1.200z",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
  flame: "M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.500 2-4.500 0 1.500 1 2.500 2 2.500 0-3-1-5 1-8z",
  check: "m5 12 5 5 9-10",
  sparkle: "M10 4l1.500 4.500L16 10l-4.500 1.500L10 16l-1.500-4.500L4 10l4.500-1.500zM18 14l.8 2.200L21 17l-2.200.8L18 20l-.8-2.200L15 17l2.200-.8z",
  leaf: "M5 19c0-8 5-13 15-14 0 10-5 15-13 15M5 19c2-5 5-8 9-10",
  coins: "M4 6c0-1.100 3.600-2 8-2s8 .9 8 2-3.600 2-8 2-8-.9-8-2zM4 6v4c0 1.100 3.600 2 8 2s8-.9 8-2V6M4 12v4c0 1.100 3.600 2 8 2s8-.9 8-2v-4",
  doc: "M7 3h10v18H7zM10 7h4M10 11h4M10 15h4",
  file: "M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6",
  play: "M7 4v16l13-8z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
};

const Ico = ({ n, size = 18, fill = "none" }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={fill} stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[n]} />
  </svg>
);

const formatNumber = (value, locale, maximumFractionDigits = 0) =>
  value.toLocaleString(locale, { maximumFractionDigits });
const getMonthLabel = (month, locale) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" })
    .format(new Date(year, monthNumber - 1, 1));
};

export default function ResultsPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle,
  onSidebarHoverChange, onSidebarFocusChange, copy,
}) {
  const shell = copy.shell;
  const t = copy.results;
  const locale = lang === "fr" ? "fr-FR" : "en-US";
  const [budget, setBudget] = useState("10000000");
  const [notice, setNotice] = useState("");

  const optimize = () => {
    setNotice("optimize");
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
          active="results"
          labels={shell}
          onHoverChange={onSidebarHoverChange}
          onFocusChange={onSidebarFocusChange}
        />

        <main className="rs-main">
          <div className="rs-head">
            <h1>{t.title}</h1>
            <p>{FILE.name} • {FILE.months} {t.months} • {t.demo}.</p>
          </div>

          {/* 1 - Anomalies */}
          <section className="rs-card">
            <h2><span className="rs-ic"><Ico n="warn" size={15} /></span>1. {t.anomalyTitle}</h2>
            <div className="rs-scroll">
              <table className="rs-table anom">
                <thead>
                  <tr>{t.anomalyColumns.map((column) => <th key={column}>{column}</th>)}</tr>
                </thead>
                <tbody>
                  {ANOMALIES.map((a) => (
                    <tr key={a.month}>
                      <td>{getMonthLabel(a.month, locale)}</td>
                      <td>{t.sources[a.source]}</td>
                      <td>{t.expected}</td>
                      <td>+ {formatNumber(a.real, locale, 1)} %</td>
                      <td>{a.excess === null ? "—" : `${formatNumber(a.excess, locale, 1)} M DA`}</td>
                      <td><span className="rs-badge"><Ico n="warn" size={11} />{t.alerts[a.alert]}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="rs-tip">
              <Ico n="bulb" size={14} />
              <b>{t.aiTipLabel}</b> {t.aiTip}
            </p>
          </section>

          <div className="rs-row">
            {/* 2 - Actions */}
            <section className="rs-card">
              <h2><span className="rs-ic"><Ico n="gear" size={15} /></span>2. {t.actionsTitle}</h2>
              <div className="rs-scroll">
                <table className="rs-table act">
                  <thead>
                    <tr>{t.actionColumns.map((column) => <th key={column}>{column}</th>)}</tr>
                  </thead>
                  <tbody>
                    {ACTIONS.map((a) => (
                      <tr key={a.name}>
                        <td>{t.actions[a.name]}</td>
                        <td>{formatNumber(a.co2, locale)} t</td>
                        <td>{formatNumber(a.savings, locale, 1)} M DA</td>
                        <td>{formatNumber(a.payback, locale, 1)} {t.year}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 3 - Optimisation */}
            <section className="rs-card">
              <h2><span className="rs-ic"><Ico n="bolt" size={15} /></span>3. {t.optimizationTitle}</h2>
              <div className="rs-opt">
                <label className="rs-budget">
                  <span>{t.budget}</span>
                  <input
                    inputMode="numeric"
                    aria-label={t.budget}
                    value={budget ? formatNumber(Number(budget), locale) : ""}
                    onChange={(e) => setBudget(e.target.value.replace(/\D/g, ""))}
                  />
                </label>
                <button type="button" className="rs-optimize" onClick={optimize} disabled={!budget}>
                  <Ico n="sparkle" size={16} />
                  {t.optimize}
                </button>
              </div>
              <div className="rs-best">
                <span className="rs-check"><Ico n="check" size={16} /></span>
                <p>
                  <b>{t.bestChoice}: {t.actions.burners} + {t.actions.insulation}</b>
                  <b>{t.co2Avoided}: {formatNumber(OPTIMIZATION.co2, locale)} t{t.perYear} • {formatNumber(OPTIMIZATION.savings, locale, 1)} M DA{t.perYear}</b>
                  <span>{formatNumber(OPTIMIZATION.valid, locale)} {t.combinations} {formatNumber(OPTIMIZATION.total, locale)} {t.withinBudget}</span>
                </p>
              </div>
              {notice && <p className="rs-notice" role="status">{t.notices[notice]}</p>}
            </section>
          </div>

          {/* 4 - Waste heat */}
          <section className="rs-card">
            <h2><span className="rs-ic"><Ico n="flame" size={15} fill="currentColor" /></span>4. {t.wasteHeatTitle}</h2>
            <div className="rs-tiles">
              {WASTE_HEAT.map((w) => (
                <article className="rs-tile" key={w.key}>
                  <Ico n={w.icon} size={18} />
                  <div>
                    <h4>{t.wasteHeat[w.key]}</h4>
                    <strong>
                      {Array.isArray(w.value)
                        ? `${formatNumber(w.value[0], locale)}–${formatNumber(w.value[1], locale)} M DA`
                        : `${formatNumber(w.value, locale, 1)} ${w.key === "electricity" ? "GWh" : w.key === "co2" ? "t" : "M DA"}${t.perYear}`}
                    </strong>
                    {w.sub && <small>
                      {Array.isArray(w.sub)
                        ? `${t.returnLabel} ${formatNumber(w.sub[0], locale, 1)}–${formatNumber(w.sub[1], locale, 1)} ${t.years}`
                        : `${formatNumber(w.sub, locale, 1)} MW`}
                    </small>}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className="rs-cta">
            <a className="rs-btn primary" href="/simulator">
              <Ico n="play" size={14} fill="currentColor" />{t.simulator}
            </a>
            <a className="rs-btn" href="/report">
              <Ico n="file" size={16} />{t.report}
            </a>
          </div>

          <p className="rs-foot">
            <Ico n="info" size={13} />
            {t.disclaimer}
          </p>
        </main>
      </div>
    </div>
  );
}