import "./DashboardPage.css";
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import SidebarToggle from "../../components/SidebarToggle.jsx";

// Données de démonstration : remplacez-les par vos appels API
const USER = "Imene Yaddaden";
const KPIS = [
  { icon: "cloud", value: 1575, unit: "tCO₂e" },
  { icon: "bolt", value: 3 },
  { icon: "link", value: 57.4, unit: "kg CO₂e / unit" },
  { icon: "bars", value: 9320, unit: "tCO₂e / year" },
];
const EMISSIONS = [172, 166, 176, 180, 180, 182, 179, 173, 177, 176, 176, 195];
const ENERGY = [
  { name: "gas", mwh: 30710, pct: 74, color: "#1f7a4f" },
  { name: "electricity", mwh: 9545, pct: 23, color: "#2aa8a8" },
  { name: "fuel", mwh: 1245, pct: 3, color: "#f0a63a" },
];
const ALERTS = [
  { color: "#d64545" },
  { color: "#f0a63a" },
  { color: "#1f7a4f" },
];
const ACTIVITY = [
  { icon: "doc" },
  { icon: "bars" },
  { icon: "bolt" },
];

const P = {
  home: "M3 11 12 3l9 8M5 9.500V21h14V9.500M10 21v-6h4v6",
  building: "M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2",
  upload: "M7 18a5 5 0 0 1-1-9.900A6 6 0 0 1 18 9a4 4 0 0 1 0 9M12 12v8m0-8-3 3m3-3 3 3",
  history: "M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3 2",
  cloud: "M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.5 3.5 0 0 1-.5 7z",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300L12 6.300M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1-1",
  bars: "M5 20V10M12 20V4M19 20v-7M3 20h18",
  download: "M12 3v12m0 0-4-4m4 4 4-4M4 20h16",
  plus: "M12 5v14M5 12h14",
  trend: "m3 17 6-6 4 4 8-8M15 7h6v6",
  doc: "M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6",
  check: "m5 12 5 5 9-10",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  chevron: "m6 9 6 6 6-6",
  calc: "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
};
const Ico = ({ n, size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[n]} />
  </svg>
);

function LineChart({ months, label }) {
  const W = 560, H = 190, L = 28, B = 22, max = 200;
  const x = (i) => L + (i * (W - L)) / 11;
  const y = (v) => H - B - (v / max) * (H - B - 6);
  const line = EMISSIONS.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  const area = `${line} L${x(11)} ${y(0)} L${x(0)} ${y(0)} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={label}>
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f7a4f" stopOpacity=".16" />
          <stop offset="1" stopColor="#1f7a4f" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 50, 100, 150, 200].map((g) => (
        <g key={g}>
          <line x1={L} x2={W} y1={y(g)} y2={y(g)} stroke="#e6ebe8" />
          <text x={L - 6} y={y(g) + 3} textAnchor="end" fontSize="8" fill="#6b7782">{g}</text>
        </g>
      ))}
      <path d={area} fill="url(#area)" />
      <path d={line} fill="none" stroke="#1f7a4f" strokeWidth="1.6" />
      {months.map((m, i) => (
        <text key={m} x={x(i)} y={H - 6} textAnchor="middle" fontSize="8" fill="#6b7782">{m}</text>
      ))}
    </svg>
  );
}

function Donut({ label, totalLabel }) {
  const r = 54, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={label}>
      {ENERGY.map((e, index) => {
        const len = (e.pct / 100) * c;
        const offset = (ENERGY.slice(0, index).reduce((total, item) => total + item.pct, 0) / 100) * c;
        const el = (
          <circle key={e.name} cx="70" cy="70" r={r} fill="none" stroke={e.color} strokeWidth="16"
            strokeDasharray={`${len - 1.5} ${c - len + 1.5}`} strokeDashoffset={-offset}
            transform="rotate(-90 70 70)" />
        );
        return el;
      })}
      <text x="70" y="70" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0f2c3f">41.5k</text>
      <text x="70" y="85" textAnchor="middle" fontSize="8" fill="#6b7782">{totalLabel}</text>
    </svg>
  );
}

export default function DashboardPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle,
  onSidebarHoverChange, onSidebarFocusChange, copy,
}) {
  const shell = copy.shell;
  const t = copy.dashboard;
  const numberLocale = lang === "fr" ? "fr-FR" : "en-US";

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
          <Ico n="home" size={22} /> <span>{shell.company}</span> <i>›</i> <strong>{shell.plantProfile}</strong>
        </nav>
        <div className="d-right">
          <div className="d-lang">
            {["en", "fr"].map((code) => (
              <button key={code} type="button" aria-pressed={lang === code} onClick={() => onLangChange(code)}>{code.toUpperCase()}</button>
            ))}
          </div>
          <button type="button" className="d-user" aria-label={USER}>
            <span className="d-avatar"><Ico n="user" size={20} /></span><span className="d-user-name">{USER}</span><Ico n="chevron" size={16} />
          </button>
        </div>
      </header>

      <div className={`d-body${sidebarExpanded ? " sidebar-expanded" : ""}`}>
        <DashboardSidebar
          active="dashboard"
          labels={shell}
          onHoverChange={onSidebarHoverChange}
          onFocusChange={onSidebarFocusChange}
        />

        <main className="d-main">
          <div className="d-title">
            <h1>{t.title}</h1>
            <div>
              <button type="button" className="d-btn"><Ico n="download" size={14} />{t.export}</button>
              <button type="button" className="d-btn primary"><Ico n="plus" size={14} />{t.addData}</button>
            </div>
          </div>

          <section className="d-kpis">
            {KPIS.map((k, index) => (
              <article className="d-card kpi" key={k.icon}>
                <h3>{t.kpis[index].label}<span className="ic"><Ico n={k.icon} /></span></h3>
                <p className="val">{k.value.toLocaleString(numberLocale, { maximumFractionDigits: 1 })} {t.kpis[index].unit && <small>{t.kpis[index].unit}</small>}</p>
                <p className="delta">{t.kpis[index].delta}</p>
                {t.kpis[index].note && <p className="note">{t.kpis[index].note}</p>}
              </article>
            ))}
          </section>

          <section className="d-row two">
            <article className="d-card">
              <h2>{t.monthlyEmissions}</h2>
              <div className="meta"><span>{t.emissionsUnit}</span><strong>{t.total}: {Number(1575).toLocaleString(numberLocale)} tCO₂e</strong></div>
              <LineChart months={t.months} label={t.monthlyEmissions} />
            </article>
            <article className="d-card">
              <h2>{t.energyTitle}</h2>
              <p className="sub">{t.energyPeriod}</p>
              <Donut label={t.energyTitle} totalLabel={t.energyTotal} />
              <ul className="legend">
                {ENERGY.map((e) => (
                  <li key={e.name}>
                    <i style={{ background: e.color }} />{t.energy[e.name]}
                    <b>{e.mwh.toLocaleString(numberLocale)} MWh</b><em>{e.pct}%</em>
                  </li>
                ))}
              </ul>
            </article>
          </section>

          <section className="d-row three">
            <article className="d-card perf">
              <p className="eyebrow">{t.performance}</p>
              <h2>{t.efficiency} <Ico n="trend" size={16} /></h2>
              <div className="score">
                <svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">
                  <circle cx="40" cy="40" r="35" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="4" />
                  <circle cx="40" cy="40" r="35" fill="none" stroke="#4fbf8a" strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={`${0.97 * 2 * Math.PI * 35} 999`} transform="rotate(-90 40 40)" />
                </svg>
                <div className="num"><b>97</b><span>OUT OF 100</span></div>
                <div>
                  <h4>{t.score}</h4>
                  <p>{t.scoreBasis}</p>
                  <span className="badge">{t.benchmark}</span>
                </div>
              </div>
              <div className="prog"><span>{t.progress}</span><b>62%</b></div>
              <div className="bar"><i style={{ width: "62%" }} /></div>
              <p className="goal">{t.goal}</p>
            </article>

            <article className="d-card">
              <p className="eyebrow dark">{t.notifications}</p>
              <h2>{t.recentAlerts} <a href="/alerts">{t.viewAll}</a></h2>
              <ul className="alerts">
                {ALERTS.map((a, index) => (
                  <li key={index}>
                    <i style={{ background: a.color }} />
                    <div><h4>{t.alerts[index].title}</h4><p>{t.alerts[index].desc}</p><time>{t.alerts[index].time}</time></div>
                  </li>
                ))}
              </ul>
            </article>

            <article className="d-card">
              <p className="eyebrow dark">{t.auditTrail}</p>
              <h2>{t.recentActivity} <Ico n="plus" size={18} /></h2>
              <ul className="acts">
                {ACTIVITY.map((a, index) => (
                  <li key={a.icon}>
                    <span className="ic"><Ico n={a.icon} /></span>
                    <div><h4>{t.activities[index].title}</h4><p>{t.activities[index].time}</p></div>
                    <Ico n="check" size={16} />
                  </li>
                ))}
              </ul>
            </article>
          </section>

          <a className="d-sim" href="/simulator">
            <span className="ic"><Ico n="calc" /></span>
            <div><h4>{t.simulatorTitle}</h4><p>{t.simulatorText}</p></div>
            <b>{t.openSimulator} <Ico n="arrow" size={16} /></b>
          </a>
        </main>
      </div>
    </div>
  );
}
