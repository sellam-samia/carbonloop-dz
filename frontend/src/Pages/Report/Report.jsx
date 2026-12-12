import { useSearchParams } from "react-router-dom";
import "../DashboardPage/DashboardPage.css"; // header + sidebar (.dash, .d-top, .d-side...)
import AnalysisTabs from "../../components/AnalysisTabs.jsx";
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import DashboardHeader from "../../components/DashboardHeader.jsx";
import "./Report.css";

const CSV_ACTIONS = [
  { key: 0, co2: 5410, savings: 33.3, payback: 0.1 },
  { key: 1, co2: 4064, savings: 25.0, payback: 0.3 },
  { key: 2, co2: 2705, savings: 24.6, payback: 1.0 },
];

const P = {
  home: "M3 11 12 3l9 8M5 9.500V21h14V9.500M10 21v-6h4v6",
  building: "M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2",
  upload: "M7 18a5 5 0 0 1-1-9.900A6 6 0 0 1 18 9a4 4 0 0 1 0 9M12 12v8m0-8-3 3m3-3 3 3",
  history: "M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3 2",
  chevron: "m6 9 6 6 6-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  file: "M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6",
  download: "M12 3v12m0 0-4-4m4 4 4-4M4 20h16",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
};

const Ico = ({ n, size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[n]} />
  </svg>
);

const CheckCircle = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#2a6b5e" />
    <path d="m7 12.500 3.500 3.500L17 9" fill="none" stroke="#fff" strokeWidth="2.200"
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function ReportPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle,
  copy,
}) {
  const shell = copy.shell;
  const t = copy.report;
  const [searchParams] = useSearchParams();
  const analysisId = searchParams.get("analysisId");

  const downloadPdf = async () => {
    // TODO: connect the backend
    // const res = await fetch("/api/report/pdf");
    // const blob = await res.blob();
    // const url = URL.createObjectURL(blob);
    // const a = document.createElement("a");
    // a.href = url; a.download = "rapport.pdf"; a.click();
    // URL.revokeObjectURL(url);
    window.print(); // temporary
  };

  const exportCsv = () => {
    const rows = [
      t.csvHeaders,
      ...CSV_ACTIONS.map((action) => [
        t.csvActions[action.key],
        action.co2,
        action.savings,
        action.payback,
      ]),
    ];
    const csv = rows.map((row) => row.join(";")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }); // BOM for Excel
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "donnees_analyse.csv";
    a.click();
    URL.revokeObjectURL(url);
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
          active="report"
          labels={shell}
        />

        <main className="rp-main">
          <div className="rp-head">
            <h1>{t.title}</h1>
            <p>{t.description}</p>
          </div>

          <AnalysisTabs active="report" analysisId={analysisId} labels={copy.analysisTabs} />

          <section className="rp-card">
            <div className="rp-body">
              <h2><Ico n="file" size={22} />{t.contentsTitle}</h2>
              <ul>
                {t.contents.map((c) => (
                  <li key={c}><CheckCircle />{c}</li>
                ))}
              </ul>
            </div>
            <div className="rp-actions">
              <button type="button" className="rp-btn primary" onClick={downloadPdf}>
                <Ico n="download" size={18} />{t.downloadPdf}
              </button>
              <button type="button" className="rp-btn" onClick={exportCsv}>
                <Ico n="external" size={17} />{t.exportCsv}
              </button>
            </div>
          </section>

          <p className="rp-foot">
            <Ico n="info" size={15} />
            {t.footer}
          </p>
        </main>
      </div>
    </div>
  );
}