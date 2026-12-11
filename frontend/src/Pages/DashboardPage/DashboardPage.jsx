import { useState } from "react";
import "./DashboardPage.css";
import "./DashboardPage.css";

// Données de démonstration : remplacez-les par vos appels API
const USER = "Imene Yaddaden";
const KPIS = [
  { label: "Total CO₂ emissions", icon: "cloud", value: "1,575", unit: "tCO₂e", delta: "↑ 3.7%" },
  { label: "Emission alerts", icon: "bolt", value: "3", delta: "↑ 1 new", note: "1 high-priority alert" },
  { label: "Emissions intensity", icon: "link", value: "57.4", unit: "kg CO₂e / unit", delta: "↑ 1.1%" },
  { label: "CO₂ avoided from baseline", icon: "bars", value: "9,320", unit: "tCO₂e / year", delta: "↓ 1.0%", note: "vs. reference baseline" },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const EMISSIONS = [172, 166, 176, 180, 180, 182, 179, 173, 177, 176, 176, 195];
const ENERGY = [
  { name: "Natural gas", mwh: 30710, pct: 74, color: "#1f7a4f" },
  { name: "Electricity", mwh: 9545, pct: 23, color: "#2aa8a8" },
  { name: "Fuel", mwh: 1245, pct: 3, color: "#f0a63a" },
];
const ALERTS = [
  { color: "#d64545", title: "High natural gas consumption", desc: "Gas use is above the expected range for this period.", time: "Today, 10:42 AM" },
  { color: "#f0a63a", title: "Abnormal electricity usage", desc: "Electricity use exceeded the daily baseline.", time: "Yesterday, 3:14 PM" },
  { color: "#1f7a4f", title: "Emissions report available", desc: "The latest emissions report is ready to review.", time: "Dec 15, 9:15 AM" },
];
const ACTIVITY = [
  { icon: "doc", title: "Emissions dashboard updated", time: "Today, 10:30 AM" },
  { icon: "bars", title: "CO₂ report generated", time: "Yesterday, 4:18 PM" },
  { icon: "bolt", title: "Energy baseline recalculated", time: "Dec 15, 2025" },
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

function LineChart() {
  const W = 560, H = 190, L = 28, B = 22, max = 200;
  const x = (i) => L + (i * (W - L)) / 11;
  const y = (v) => H - B - (v / max) * (H - B - 6);
  const line = EMISSIONS.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  const area = `${line} L${x(11)} ${y(0)} L${x(0)} ${y(0)} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Monthly CO₂ emissions">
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
      {MONTHS.map((m, i) => (
        <text key={m} x={x(i)} y={H - 6} textAnchor="middle" fontSize="8" fill="#6b7782">{m}</text>
      ))}
    </svg>
  );
}

function Donut() {
  const r = 54, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 140 140" className="donut" role="img" aria-label="Energy breakdown">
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
      <text x="70" y="85" textAnchor="middle" fontSize="8" fill="#6b7782">Total MWh</text>
    </svg>
  );
}

export default function DashboardPage() {
  const [lang, setLang] = useState("fr");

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
              <button key={c} type="button" aria-pressed={lang === c} onClick={() => setLang(c)}>{c.toUpperCase()}</button>
            ))}
          </div>
          <button type="button" className="d-user" aria-label={USER}>
            <span className="d-avatar"><Ico n="user" size={20} /></span><span className="d-user-name">{USER}</span><Ico n="chevron" size={16} />
          </button>
        </div>
      </header>

      <div className="d-body">
        <aside className="d-side">
          <p className="d-group">ACCUEIL</p>
          <a className="d-link on" href="/dashboard"><Ico n="home" size={22} />Tableau de bord</a>
          <a className="d-link" href="/profile"><Ico n="building" size={22} />Profil</a>
          <p className="d-group">DONNÉES</p>
          <a className="d-link" href="/import"><Ico n="upload" size={22} />Importer des données</a>
          <a className="d-link" href="/history"><Ico n="history" size={22} />Historique</a>
        </aside>

        <main className="d-main">
          <div className="d-title">
            <h1>Tableau de bord</h1>
            <div>
              <button type="button" className="d-btn"><Ico n="download" size={14} />Export report</button>
              <button type="button" className="d-btn primary"><Ico n="plus" size={14} />Add reporting data</button>
            </div>
          </div>

          <section className="d-kpis">
            {KPIS.map((k) => (
              <article className="d-card kpi" key={k.label}>
                <h3>{k.label}<span className="ic"><Ico n={k.icon} /></span></h3>
                <p className="val">{k.value} {k.unit && <small>{k.unit}</small>}</p>
                <p className="delta">{k.delta}</p>
                {k.note && <p className="note">{k.note}</p>}
              </article>
            ))}
          </section>

          <section className="d-row two">
            <article className="d-card">
              <h2>Monthly CO₂ emissions</h2>
              <div className="meta"><span>Emissions (tCO₂e)</span><strong>Total: 1,575 tCO₂e</strong></div>
              <LineChart />
            </article>
            <article className="d-card">
              <h2>Energy consumption breakdown</h2>
              <p className="sub">December 2025 · by energy source</p>
              <Donut />
              <ul className="legend">
                {ENERGY.map((e) => (
                  <li key={e.name}>
                    <i style={{ background: e.color }} />{e.name}
                    <b>{e.mwh.toLocaleString("en-US")} MWh</b><em>{e.pct}%</em>
                  </li>
                ))}
              </ul>
            </article>
          </section>

          <section className="d-row three">
            <article className="d-card perf">
              <p className="eyebrow">ENVIRONMENTAL PERFORMANCE</p>
              <h2>Efficiency &amp; reduction target <Ico n="trend" size={16} /></h2>
              <div className="score">
                <svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">
                  <circle cx="40" cy="40" r="35" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="4" />
                  <circle cx="40" cy="40" r="35" fill="none" stroke="#4fbf8a" strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={`${0.97 * 2 * Math.PI * 35} 999`} transform="rotate(-90 40 40)" />
                </svg>
                <div className="num"><b>97</b><span>OUT OF 100</span></div>
                <div>
                  <h4>Energy efficiency score</h4>
                  <p>Based on energy use and production output.</p>
                  <span className="badge">Above benchmark</span>
                </div>
              </div>
              <div className="prog"><span>Progress toward CO₂ target</span><b>62%</b></div>
              <div className="bar"><i style={{ width: "62%" }} /></div>
              <p className="goal">Goal: 15% lower emissions vs. baseline</p>
            </article>

            <article className="d-card">
              <p className="eyebrow dark">NOTIFICATIONS</p>
              <h2>Recent alerts <a href="/alerts">View all</a></h2>
              <ul className="alerts">
                {ALERTS.map((a) => (
                  <li key={a.title}>
                    <i style={{ background: a.color }} />
                    <div><h4>{a.title}</h4><p>{a.desc}</p><time>{a.time}</time></div>
                  </li>
                ))}
              </ul>
            </article>

            <article className="d-card">
              <p className="eyebrow dark">AUDIT TRAIL</p>
              <h2>Recent activity <Ico n="plus" size={18} /></h2>
              <ul className="acts">
                {ACTIVITY.map((a) => (
                  <li key={a.title}>
                    <span className="ic"><Ico n={a.icon} /></span>
                    <div><h4>{a.title}</h4><p>{a.time}</p></div>
                    <Ico n="check" size={16} />
                  </li>
                ))}
              </ul>
            </article>
          </section>

          <a className="d-sim" href="/simulator">
            <span className="ic"><Ico n="calc" /></span>
            <div><h4>What could a 10% gas reduction save?</h4><p>Test a reduction scenario to see the impact on energy use, emissions and cost.</p></div>
            <b>Open simulator <Ico n="arrow" size={16} /></b>
          </a>
        </main>
      </div>
    </div>
  );
}
