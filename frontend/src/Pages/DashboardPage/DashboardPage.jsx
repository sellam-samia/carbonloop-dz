import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api";
import "./DashboardPage.css";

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

const formatNumber = (value, maximumFractionDigits = 0) =>
  value == null ? "—" : Number(value).toLocaleString("en-US", { maximumFractionDigits });

function formatMonth(value) {
  const [year, month] = String(value).split("-").map(Number);
  return year && month ? new Date(year, month - 1).toLocaleString("en-US", { month: "short" }) : value;
}

function LineChart({ monthly }) {
  const W = 560, H = 190, L = 32, B = 22;
  const maxValue = Math.max(...monthly.map((item) => Number(item.totalT) || 0), 0);
  const max = maxValue ? Math.ceil(maxValue / 50) * 50 : 1;
  const x = (i) => monthly.length === 1 ? W / 2 : L + (i * (W - L)) / (monthly.length - 1);
  const y = (value) => H - B - (value / max) * (H - B - 6);
  const line = monthly.map((item, i) => `${i ? "L" : "M"}${x(i)} ${y(Number(item.totalT) || 0)}`).join(" ");
  const area = monthly.length > 1 ? `${line} L${x(monthly.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z` : "";
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Monthly CO₂ emissions">
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f7a4f" stopOpacity=".16" />
          <stop offset="1" stopColor="#1f7a4f" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={L} x2={W} y1={y(max * tick)} y2={y(max * tick)} stroke="#e6ebe8" />
          <text x={L - 6} y={y(max * tick) + 3} textAnchor="end" fontSize="8" fill="#6b7782">{formatNumber(max * tick)}</text>
        </g>
      ))}
      {area && <path d={area} fill="url(#area)" />}
      {monthly.length > 1 && <path d={line} fill="none" stroke="#1f7a4f" strokeWidth="1.6" />}
      {monthly.map((item, i) => (
        <g key={item.month}>
          <circle cx={x(i)} cy={y(Number(item.totalT) || 0)} r="3" fill={item.isAnomaly ? "#d64545" : "#1f7a4f"} />
          <text x={x(i)} y={H - 6} textAnchor="middle" fontSize="8" fill="#6b7782">{formatMonth(item.month)}</text>
        </g>
      ))}
    </svg>
  );
}

export default function DashboardPage() {
  const [lang, setLang] = useState("fr");
  const [dashboard, setDashboard] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([apiRequest("/dashboard"), apiRequest("/company")])
      .then(([dashboardData, companyData]) => {
        if (!active) return;
        setDashboard(dashboardData);
        setCompany(companyData);
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Unable to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const hasAnalysis = dashboard?.hasAnalysis;
  const monthly = hasAnalysis ? dashboard.monthly : [];
  const processShare = Number(dashboard?.processSharePct) || 0;
  const actionNames = dashboard?.avoidable?.actionNames || [];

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
          <button type="button" className="d-user" aria-label={company?.name || "My account"}>
            <span className="d-avatar"><Ico n="user" size={20} /></span><span className="d-user-name">{company?.name || "My account"}</span><Ico n="chevron" size={16} />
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
              <Link to="/import" className="d-btn primary"><Ico n="plus" size={14} />Add reporting data</Link>
            </div>
          </div>

          {loading && <p className="dashboard-state" role="status">Loading dashboard…</p>}
          {error && <p className="dashboard-state error" role="alert">{error}</p>}

          <section className="d-kpis">
            <article className="d-card kpi">
              <h3>Total CO₂ emissions<span className="ic"><Ico n="cloud" /></span></h3>
              <p className="val">{formatNumber(dashboard?.co2Total12m, 2)} <small>tCO₂e</small></p>
              <p className="note">Latest completed analysis</p>
            </article>
            <article className="d-card kpi">
              <h3>Emission anomalies<span className="ic"><Ico n="bolt" /></span></h3>
              <p className="val">{hasAnalysis ? formatNumber(dashboard.anomalies.total) : "—"}</p>
              <p className="note">Detected in latest analysis</p>
            </article>
            <article className="d-card kpi">
              <h3>Process emissions<span className="ic"><Ico n="link" /></span></h3>
              <p className="val">{formatNumber(dashboard?.co2Process12m, 2)} <small>tCO₂e</small></p>
              <p className="note">{hasAnalysis ? `${formatNumber(processShare)}% of total` : "Latest completed analysis"}</p>
            </article>
            <article className="d-card kpi">
              <h3>CO₂ avoidable<span className="ic"><Ico n="bars" /></span></h3>
              <p className="val">{formatNumber(dashboard?.avoidable?.co2AvoidedT, 2)} <small>tCO₂e</small></p>
              <p className="note">Based on the default optimization</p>
            </article>
          </section>

          <section className="d-row two">
            <article className="d-card">
              <h2>Monthly CO₂ emissions</h2>
              {hasAnalysis && monthly.length > 0 ? (
                <>
                  <div className="meta"><span>Emissions (tCO₂e)</span><strong>Total: {formatNumber(dashboard.co2Total12m, 2)} tCO₂e</strong></div>
                  <LineChart monthly={monthly} />
                </>
              ) : <p className="dashboard-empty">{loading ? "Loading analysis data…" : "No completed analysis yet. Import data to see monthly emissions."}</p>}
            </article>
            <article className="d-card">
              <h2>Emission anomalies</h2>
              <p className="sub">{hasAnalysis ? dashboard.filename : "Latest completed analysis"}</p>
              <ul className="legend">
                <li><i style={{ background: "#d64545" }} />Gas anomalies <b>{hasAnalysis ? formatNumber(dashboard.anomalies.gas) : "—"}</b></li>
                <li><i style={{ background: "#f0a63a" }} />Electricity anomalies <b>{hasAnalysis ? formatNumber(dashboard.anomalies.electricity) : "—"}</b></li>
              </ul>
            </article>
          </section>

          <section className="d-row three">
            <article className="d-card perf">
              <p className="eyebrow">PROCESS EMISSIONS</p>
              <h2>Share of total emissions <Ico n="trend" size={16} /></h2>
              <div className="score">
                <svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">
                  <circle cx="40" cy="40" r="35" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="4" />
                  <circle cx="40" cy="40" r="35" fill="none" stroke="#4fbf8a" strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={`${(processShare / 100) * 2 * Math.PI * 35} 999`} transform="rotate(-90 40 40)" />
                </svg>
                <div className="num"><b>{hasAnalysis ? formatNumber(processShare) : "—"}</b><span>PERCENT</span></div>
                <div>
                  <h4>{formatNumber(dashboard?.co2Process12m, 2)} tCO₂e</h4>
                  <p>Process emissions in the latest completed analysis.</p>
                </div>
              </div>
              <div className="prog"><span>Process emissions share</span><b>{hasAnalysis ? `${formatNumber(processShare)}%` : "—"}</b></div>
              <div className="bar"><i style={{ width: `${Math.min(processShare, 100)}%` }} /></div>
              <p className="goal">From analysis {dashboard?.analysisId ?? "—"}</p>
            </article>

            <article className="d-card">
              <p className="eyebrow dark">OPTIMIZATION</p>
              <h2>Potential savings</h2>
              <ul className="alerts">
                <li>
                  <i style={{ background: "#1f7a4f" }} />
                  <div><h4>{formatNumber(dashboard?.avoidable?.savingsDaYear, 2)} DA / year</h4><p>Estimated annual savings from the default optimization.</p></div>
                </li>
                <li>
                  <i style={{ background: "#2aa8a8" }} />
                  <div><h4>{formatNumber(dashboard?.avoidable?.co2AvoidedT, 2)} tCO₂e</h4><p>Potential avoided emissions.</p></div>
                </li>
              </ul>
            </article>

            <article className="d-card">
              <p className="eyebrow dark">LATEST ANALYSIS</p>
              <h2>Analysis details</h2>
              <ul className="acts">
                <li>
                  <span className="ic"><Ico n="doc" /></span>
                  <div><h4>{hasAnalysis ? dashboard.filename : "No completed analysis"}</h4><p>{dashboard?.analyzedAt ? new Date(dashboard.analyzedAt).toLocaleString() : "Import and analyze a data file to begin."}</p></div>
                </li>
                {actionNames.map((name) => (
                  <li key={name}>
                    <span className="ic"><Ico n="check" /></span>
                    <div><h4>{name}</h4><p>Recommended optimization</p></div>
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
