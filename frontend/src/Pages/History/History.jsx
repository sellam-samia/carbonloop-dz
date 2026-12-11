import { useMemo, useState } from "react";
import "../DashboardPage/DashboardPage.css"; // header + sidebar (.dash, .d-top, .d-side...)
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import SidebarToggle from "../../components/SidebarToggle.jsx";
import "./History.css";

const USER = "Imene Yaddaden";

// Demo data: replace with your API call (GET /api/history)
const ROWS = [
  { id: 1, month: 12, year: 2026, emissions: 89400, energy: 8980, anomalies: 3 },
  { id: 2, month: 11, year: 2026, emissions: 87600, energy: 8740, anomalies: 1 },
  { id: 3, month: 10, year: 2026, emissions: 90200, energy: 9020, anomalies: 5 },
  { id: 4, month: 9, year: 2026, emissions: 88900, energy: 8890, anomalies: 2 },
  { id: 5, month: 8, year: 2026, emissions: 84300, energy: 8430, anomalies: 6 },
  { id: 6, month: 7, year: 2026, emissions: 81800, energy: 8180, anomalies: 7 },
  { id: 7, month: 6, year: 2026, emissions: 85100, energy: 8510, anomalies: 9 },
  { id: 8, month: 5, year: 2026, emissions: 87300, energy: 8730, anomalies: 4 },
  { id: 9, month: 4, year: 2026, emissions: 86200, energy: 8620, anomalies: 8 },
  { id: 10, month: 3, year: 2026, emissions: 84600, energy: 8460, anomalies: 9 },
  { id: 11, month: 2, year: 2026, emissions: 79100, energy: 7910, anomalies: 4 },
  { id: 12, month: 1, year: 2026, emissions: 82400, energy: 8240, anomalies: 5 },
];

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

export default function HistoryPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle,
  onSidebarHoverChange, onSidebarFocusChange, copy,
}) {
  const shell = copy.shell;
  const t = copy.history;
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [notice, setNotice] = useState("");
  const locale = lang === "fr" ? "fr-FR" : "en-US";

  const years = useMemo(
    () => [...new Set(ROWS.map((row) => row.year))].sort((a, b) => b - a),
    []
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const dateFormatter = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
    return ROWS.filter((row) => {
      const date = dateFormatter.format(new Date(row.year, row.month - 1, 1));
      return (year === "all" || String(row.year) === year) && (!q || date.toLowerCase().includes(q));
    }).map((row) => ({
      ...row,
      date: dateFormatter.format(new Date(row.year, row.month - 1, 1)),
    }));
  }, [locale, query, year]);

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
          active="history"
          labels={shell}
          onHoverChange={onSidebarHoverChange}
          onFocusChange={onSidebarFocusChange}
        />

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
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label={t.searchLabel}
                  />
                </label>

                <label className="hs-select">
                  <Ico n="calendar" size={16} />
                  <select value={year} onChange={(e) => setYear(e.target.value)} aria-label={t.yearLabel}>
                    <option value="all">{t.allYears}</option>
                    {years.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                  <Ico n="chevron" size={14} />
                </label>
              </div>

              <a className="hs-import" href="/import">
                <Ico n="share" size={16} />{t.import}
              </a>
            </div>

            <div className="hs-scroll">
              <table className="hs-table">
                <thead>
                  <tr>
                    {t.columns.map((column) => <th key={column}>{column}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="strong">{r.date}</td>
                      <td>{r.emissions.toLocaleString(locale)} tCO₂e</td>
                      <td>{r.energy.toLocaleString(locale)} MWh</td>
                      <td>{r.anomalies.toLocaleString(locale)}</td>
                      <td className="acts">
                        <button type="button" onClick={() => setNotice("details")}>{t.details}</button>
                        {" - "}
                        <button type="button" onClick={() => setNotice("report")}>{t.report}</button>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr><td colSpan="5" className="empty">{t.empty}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {notice && <p className="hs-notice" role="status">{t.notices[notice]}</p>}
          </section>
        </main>
      </div>
    </div>
  );
}