import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listCementAnalyses } from "../../services/cementAnalysisHistory";
import "../DashboardPage/DashboardPage.css";
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import DashboardHeader from "../../components/DashboardHeader.jsx";
import "./History.css";

const P = {
  home: "M3 11 12 3l9 8M5 9.500V21h14V9.500M10 21v-6h4v6",
  building: "M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2",
  upload: "M7 18a5 5 0 0 1-1-9.900A6 6 0 0 1 18 9a4 4 0 0 1 0 9M12 12v8m0-8-3 3m3-3 3 3",
  history: "M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3 2",
  chevron: "m6 9 6 6 6-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.300-4.300",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M12 14h2M16 14h2M8 17h2M12 17h2M16 17h2",
  share: "M12 15V4m0 0L8 8m4-4 4 4M5 14v6h14v-6",
};

const Ico = ({ n, size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[n]} />
  </svg>
);

function formatNumber(value, locale) {
  return Number(value).toLocaleString(locale, { maximumFractionDigits: 1 });
}

export default function HistoryPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle, copy,
}) {
  const shell = copy.shell;
  const t = copy.history;
  const locale = lang === "fr" ? "fr-FR" : "en-US";
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");

  useEffect(() => {
    let active = true;
    listCementAnalyses()
      .then((records) => {
        if (active) setAnalyses(records);
      })
      .catch(() => {
        if (active) setError(t.loadFailed);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [t.loadFailed]);

  const years = useMemo(() => [...new Set(analyses.map(
    (analysis) => new Date(analysis.createdAt).getFullYear()
  ))].sort((a, b) => b - a), [analyses]);

  const rows = useMemo(() => {
    const search = query.trim().toLowerCase();
    const formatter = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
    return analyses.filter((analysis) => {
      const date = new Date(analysis.createdAt);
      const matchesYear = year === "all" || String(date.getFullYear()) === year;
      return matchesYear && (!search || analysis.filename.toLowerCase().includes(search));
    }).map((analysis) => ({
      ...analysis,
      date: formatter.format(new Date(analysis.createdAt)),
    }));
  }, [analyses, locale, query, year]);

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
        <DashboardSidebar active="history" labels={shell} />
        <main className="hs-main">
          <div className="hs-head">
            <h1>{t.title}</h1>
            <p>{t.description}</p>
          </div>
          <section className="hs-card">
            <div className="hs-toolbar">
              <div className="hs-tools">
                <label className="hs-search">
                  <Ico n="search" size={16} />
                  <input
                    type="search"
                    placeholder={t.search}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label={t.searchLabel}
                  />
                </label>
                <label className="hs-select">
                  <Ico n="calendar" size={16} />
                  <select value={year} onChange={(event) => setYear(event.target.value)} aria-label={t.yearLabel}>
                    <option value="all">{t.allYears}</option>
                    {years.map((value) => <option key={value} value={value}>{value}</option>)}
                  </select>
                  <Ico n="chevron" size={14} />
                </label>
              </div>
              <Link className="hs-import" to="/import">
                <Ico n="share" size={16} />{t.import}
              </Link>
            </div>
            <div className="hs-scroll">
              <table className="hs-table">
                <thead><tr>{t.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="strong">{row.date}</td>
                      <td>{row.filename}</td>
                      <td>{Number(row.monthsCount).toLocaleString(locale)}</td>
                      <td>{formatNumber(row.result.latest_month_co2.total, locale)} tCO₂e</td>
                      <td>{row.result.alerts.length.toLocaleString(locale)}</td>
                      <td className="acts">
                        <Link to={`/results/cement/${row.id}`}>{t.details}</Link>
                      </td>
                    </tr>
                  ))}
                  {!loading && rows.length === 0 && (
                    <tr><td colSpan="6" className="empty">{error || t.empty}</td></tr>
                  )}
                  {loading && <tr><td colSpan="6" className="empty">{t.loading}</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
