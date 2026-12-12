import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api";
import { listCementAnalyses } from "../../services/cementAnalysisHistory";
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import DashboardHeader from "../../components/DashboardHeader.jsx";

// Données de démonstration : remplacez-les par vos appels API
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
import SidebarToggle from "../../components/SidebarToggle.jsx";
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

const formatNumber = (value, maximumFractionDigits = 0, locale = "en-US") =>
  value == null ? "—" : Number(value).toLocaleString(locale, { maximumFractionDigits });

function formatMonth(value) {
  const [year, month] = String(value).split("-").map(Number);
  return year && month ? new Date(year, month - 1).toLocaleString("en-US", { month: "short" }) : value;
}

function LineChart({ monthly, label }) {
  const W = 560, H = 190, L = 32, B = 22;
  const maxValue = Math.max(...monthly.map((item) => Number(item.totalT) || 0), 0);
  const max = maxValue ? Math.ceil(maxValue / 50) * 50 : 1;
  const x = (i) => monthly.length === 1 ? W / 2 : L + (i * (W - L)) / (monthly.length - 1);
  const y = (value) => H - B - (value / max) * (H - B - 6);
  const line = monthly.map((item, i) => `${i ? "L" : "M"}${x(i)} ${y(Number(item.totalT) || 0)}`).join(" ");
  const area = monthly.length > 1 ? `${line} L${x(monthly.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z` : "";
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={label}>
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

function cementRecordToDashboard(record) {
  if (!record?.result?.latest_month_co2) return null;

  const emissions = record.result.latest_month_co2;
  const alerts = Array.isArray(record.result.alerts) ? record.result.alerts : [];
  const recommendations = new Map();

  alerts.forEach((alert) => {
    (alert.recommendations || []).forEach((item) => {
      if (item?.id) recommendations.set(item.id, item);
    });
  });

  const actionNames = [...recommendations.values()].map((item) => item.name).filter(Boolean);
  const co2AvoidedT = [...recommendations.values()].reduce(
    (sum, item) => sum + (Number(item.co2_avoided_t) || 0),
    0,
  );
  const savingsDaYear = [...recommendations.values()].reduce(
    (sum, item) => sum + (Number(item.savings_da_year) || 0),
    0,
  );

  const anomalyMonths = new Set(alerts.map((alert) => alert.month).filter(Boolean));
  const parsedMonthly = Array.isArray(record.monthly)
    ? record.monthly.map((item) => ({ ...item, isAnomaly: anomalyMonths.has(item.month) }))
    : [];

  const co2Total = parsedMonthly.length
    ? parsedMonthly.reduce((sum, item) => sum + (Number(item.totalT) || 0), 0)
    : (Number(emissions.total) || 0);
  const co2Process = parsedMonthly.length
    ? parsedMonthly.reduce((sum, item) => sum + (Number(item.processT) || 0), 0)
    : (Number(emissions.process) || 0);

  const latestMonth = parsedMonthly.length
    ? parsedMonthly[parsedMonthly.length - 1].month
    : (alerts.map((alert) => alert.month).filter(Boolean).sort().at(-1) || record.createdAt?.slice(0, 7));

  return {
    hasAnalysis: true,
    analysisId: record.id,
    filename: record.filename,
    analyzedAt: record.createdAt,
    co2Total12m: co2Total,
    co2Process12m: co2Process,
    processSharePct: co2Total > 0 ? Math.round((co2Process / co2Total) * 100) : 0,
    anomalies: {
      total: alerts.length,
      gas: alerts.filter((alert) => ["gas_m3", "GAS", "gas"].includes(alert.source)).length,
      electricity: alerts.filter((alert) => ["electricity_kwh", "ELECTRICITY", "electricity"].includes(alert.source)).length,
    },
    avoidable: { co2AvoidedT, savingsDaYear, actionNames },
    monthly: parsedMonthly.length
      ? parsedMonthly
      : (latestMonth ? [{ month: latestMonth, totalT: Number(emissions.total) || 0, isAnomaly: alerts.length > 0 }] : []),
  };
}

export default function DashboardPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle,
  copy,
}) {
  const shell = copy.shell;
  const t = copy.dashboard;
  const numberLocale = lang === "fr" ? "fr-FR" : "en-US";
  const [dashboard, setDashboard] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([
      apiRequest("/dashboard").catch(() => ({ hasAnalysis: false })),
      apiRequest("/company").catch(() => null),
      listCementAnalyses().catch(() => []),
    ])
      .then(([dashboardData, companyData, cementAnalyses]) => {
        if (!active) return;

        let nextDashboard = dashboardData;
        if (!dashboardData?.hasAnalysis && cementAnalyses.length > 0) {
          nextDashboard = cementRecordToDashboard(cementAnalyses[0]) || dashboardData;
        }

        setDashboard(nextDashboard);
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
  const metricCopy = lang === "fr"
    ? {
      labels: ["Émissions totales de CO₂", "Anomalies d’émissions", "Émissions de procédé", "CO₂ évitable"],
      analysisNote: "Dernière analyse terminée",
      anomaliesNote: "Détectées dans la dernière analyse",
      optimizationNote: "Selon l’optimisation par défaut",
      gasAnomalies: "Anomalies liées au gaz",
      electricityAnomalies: "Anomalies liées à l’électricité",
      processShare: "Part des émissions de procédé",
      processDescription: "Émissions de procédé dans la dernière analyse terminée.",
      analysisPrefix: "Analyse",
      optimization: "OPTIMISATION",
      savings: "Économies potentielles",
      annualSavings: "Économies annuelles estimées",
      avoidedEmissions: "Émissions potentiellement évitées",
      latestAnalysis: "DERNIÈRE ANALYSE",
      analysisDetails: "Détails de l’analyse",
      noAnalysis: "Aucune analyse terminée",
      importPrompt: "Importez et analysez des données pour commencer.",
      recommended: "Optimisation recommandée",
      loading: "Chargement du tableau de bord…",
      noCompletedAnalysis: "Aucune analyse terminée. Importez des données pour voir les émissions mensuelles.",
    }
    : {
      labels: ["Total CO₂ emissions", "Emission anomalies", "Process emissions", "Avoidable CO₂"],
      analysisNote: "Latest completed analysis",
      anomaliesNote: "Detected in latest analysis",
      optimizationNote: "Based on the default optimization",
      gasAnomalies: "Gas anomalies",
      electricityAnomalies: "Electricity anomalies",
      processShare: "Process emissions share",
      processDescription: "Process emissions in the latest completed analysis.",
      analysisPrefix: "Analysis",
      optimization: "OPTIMIZATION",
      savings: "Potential savings",
      annualSavings: "Estimated annual savings",
      avoidedEmissions: "Potential avoided emissions",
      latestAnalysis: "LATEST ANALYSIS",
      analysisDetails: "Analysis details",
      noAnalysis: "No completed analysis",
      importPrompt: "Import and analyze a data file to begin.",
      recommended: "Recommended optimization",
      loading: "Loading dashboard…",
      noCompletedAnalysis: "No completed analysis yet. Import data to see monthly emissions.",
    };

  return (
    <div className="dash">
      <DashboardHeader
        lang={lang}
        onLangChange={onLangChange}
        sidebarExpanded={sidebarExpanded}
        onSidebarToggle={onSidebarToggle}
        labels={shell}
      />

      <div className={`d-body${sidebarExpanded ? " sidebar-expanded" : ""}`}>
        <DashboardSidebar
          active="dashboard"
          labels={shell}
        />

        <main className="d-main">
          <div className="d-title">
            <h1>{t.title}</h1>
          </div>

          {loading && <p className="dashboard-state" role="status">{metricCopy.loading}</p>}
          {error && <p className="dashboard-state error" role="alert">{error}</p>}

          <section className="d-kpis">
            <article className="d-card kpi">
              <h3>{metricCopy.labels[0]}<span className="ic"><Ico n="cloud" /></span></h3>
              <p className="val">{formatNumber(dashboard?.co2Total12m, 2, numberLocale)} <small>tCO₂e</small></p>
              <p className="note">{metricCopy.analysisNote}</p>
            </article>
            <article className="d-card kpi">
              <h3>{metricCopy.labels[1]}<span className="ic"><Ico n="bolt" /></span></h3>
              <p className="val">{hasAnalysis ? formatNumber(dashboard.anomalies.total, 0, numberLocale) : "—"}</p>
              <p className="note">{metricCopy.anomaliesNote}</p>
            </article>
            <article className="d-card kpi">
              <h3>{metricCopy.labels[2]}<span className="ic"><Ico n="link" /></span></h3>
              <p className="val">{formatNumber(dashboard?.co2Process12m, 2, numberLocale)} <small>tCO₂e</small></p>
              <p className="note">{hasAnalysis ? `${formatNumber(processShare, 0, numberLocale)}%` : metricCopy.analysisNote}</p>
            </article>
            <article className="d-card kpi">
              <h3>{metricCopy.labels[3]}<span className="ic"><Ico n="bars" /></span></h3>
              <p className="val">{formatNumber(dashboard?.avoidable?.co2AvoidedT, 2, numberLocale)} <small>tCO₂e</small></p>
              <p className="note">{metricCopy.optimizationNote}</p>
            </article>
          </section>

          <section className="d-row two">
            <article className="d-card">
              <h2>Monthly CO₂ emissions</h2>
              {hasAnalysis && monthly.length > 0 ? (
                <>
                  <div className="meta"><span>{t.emissionsUnit}</span><strong>{t.total}: {formatNumber(dashboard.co2Total12m, 2, numberLocale)} tCO₂e</strong></div>
                  <LineChart monthly={monthly} label={t.monthlyEmissions} />
                </>
              ) : <p className="dashboard-empty">{loading ? metricCopy.loading : metricCopy.noCompletedAnalysis}</p>}
            </article>
            <article className="d-card">
              <h2>{t.recentAlerts}</h2>
              <p className="sub">{hasAnalysis ? dashboard.filename : metricCopy.analysisNote}</p>
              <ul className="legend">
                <li><i style={{ background: "#d64545" }} />{metricCopy.gasAnomalies}<b>{hasAnalysis ? formatNumber(dashboard.anomalies.gas, 0, numberLocale) : "—"}</b></li>
                <li><i style={{ background: "#f0a63a" }} />{metricCopy.electricityAnomalies}<b>{hasAnalysis ? formatNumber(dashboard.anomalies.electricity, 0, numberLocale) : "—"}</b></li>
              </ul>
            </article>
          </section>

          <section className="d-row three">
            <article className="d-card perf">
              <p className="eyebrow">{t.performance}</p>
              <h2>{metricCopy.processShare} <Ico n="trend" size={16} /></h2>
              <div className="score">
                <svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">
                  <circle cx="40" cy="40" r="35" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="4" />
                  <circle cx="40" cy="40" r="35" fill="none" stroke="#4fbf8a" strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={`${(processShare / 100) * 2 * Math.PI * 35} 999`} transform="rotate(-90 40 40)" />
                </svg>
                <div className="num"><b>{hasAnalysis ? formatNumber(processShare, 0, numberLocale) : "—"}</b><span>%</span></div>
                <div>
                  <h4>{formatNumber(dashboard?.co2Process12m, 2, numberLocale)} tCO₂e</h4>
                  <p>{metricCopy.processDescription}</p>
                </div>
              </div>
              <div className="prog"><span>{metricCopy.processShare}</span><b>{hasAnalysis ? `${formatNumber(processShare, 0, numberLocale)}%` : "—"}</b></div>
              <div className="bar"><i style={{ width: `${Math.min(processShare, 100)}%` }} /></div>
              <p className="goal">{metricCopy.analysisPrefix} {dashboard?.analysisId ?? "—"}</p>
            </article>

            <article className="d-card">
              <p className="eyebrow dark">{metricCopy.optimization}</p>
              <h2>{metricCopy.savings}</h2>
              <ul className="alerts">
                <li>
                  <i style={{ background: "#1f7a4f" }} />
                  <div><h4>{formatNumber(dashboard?.avoidable?.savingsDaYear, 2, numberLocale)} DA / year</h4><p>{metricCopy.annualSavings}</p></div>
                </li>
                <li>
                  <i style={{ background: "#2aa8a8" }} />
                  <div><h4>{formatNumber(dashboard?.avoidable?.co2AvoidedT, 2, numberLocale)} tCO₂e</h4><p>{metricCopy.avoidedEmissions}</p></div>
                </li>
              </ul>
            </article>

            <article className="d-card">
              <p className="eyebrow dark">{metricCopy.latestAnalysis}</p>
              <h2>{metricCopy.analysisDetails}</h2>
              <ul className="acts">
                <li>
                  <span className="ic"><Ico n="doc" /></span>
                  <div><h4>{hasAnalysis ? dashboard.filename : metricCopy.noAnalysis}</h4><p>{dashboard?.analyzedAt ? new Date(dashboard.analyzedAt).toLocaleString(numberLocale) : metricCopy.importPrompt}</p></div>
                </li>
                {actionNames.map((name) => (
                  <li key={name}>
                    <span className="ic"><Ico n="check" /></span>
                    <div><h4>{name}</h4><p>{metricCopy.recommended}</p></div>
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
