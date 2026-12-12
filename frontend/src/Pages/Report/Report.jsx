import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getCementAnalysis } from "../../services/cementAnalysisHistory";
import AnalysisTabs from "../../components/AnalysisTabs.jsx";
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import DashboardHeader from "../../components/DashboardHeader.jsx";
import "../DashboardPage/DashboardPage.css";
import "./Report.css";

const EMPTY_ALERTS = [];

const P = {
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

function formatNumber(value, locale, digits = 1) {
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString(locale, { maximumFractionDigits: digits })
    : "—";
}

function formatMonth(value, locale) {
  const date = new Date(`${value}-01T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(date);
}

export default function ReportPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle, copy,
}) {
  const shell = copy.shell;
  const t = copy.report;
  const resultCopy = copy.cementResults;
  const locale = lang === "fr" ? "fr-FR" : "en-US";
  const [searchParams] = useSearchParams();
  const analysisId = searchParams.get("analysisId");
  const [stored, setStored] = useState({ id: "", analysis: null, error: "" });

  useEffect(() => {
    if (!analysisId) return undefined;
    let active = true;
    getCementAnalysis(analysisId)
      .then((analysis) => {
        if (active) {
          setStored({
            id: analysisId,
            analysis: analysis || null,
            error: analysis ? "" : resultCopy.loadFailed,
          });
        }
      })
      .catch(() => {
        if (active) setStored({ id: analysisId, analysis: null, error: resultCopy.loadFailed });
      });
    return () => { active = false; };
  }, [analysisId, resultCopy.loadFailed]);

  const analysis = stored.id === analysisId ? stored.analysis : null;
  const loading = Boolean(analysisId) && stored.id !== analysisId;
  const error = analysisId && stored.id === analysisId ? stored.error : "";
  const emissions = analysis?.result?.latest_month_co2;
  const alerts = analysis?.result?.alerts ?? EMPTY_ALERTS;
  const recommendations = useMemo(() => {
    const unique = new Map();
    alerts.forEach((alert) => {
      (alert.recommendations || []).forEach((item) => {
        if (!unique.has(item.id)) unique.set(item.id, item);
      });
    });
    return [...unique.values()].sort((a, b) => (
      Number(a.payback_years ?? Number.POSITIVE_INFINITY)
      - Number(b.payback_years ?? Number.POSITIVE_INFINITY)
    ));
  }, [alerts]);

  const downloadPdf = () => window.print();

  const exportCsv = () => {
    const rows = [
      t.csvHeaders,
      ...recommendations.map((item) => [
        item.name,
        item.co2_avoided_t ?? "",
        item.savings_da_year == null ? "" : Number((item.savings_da_year / 1e6).toFixed(1)),
        item.payback_years ?? "",
      ]),
    ];
    const csv = rows.map((row) => row.join(";")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rapport_analyse.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const reportMetrics = emissions ? [
    [resultCopy.gas, emissions.gas_m3],
    [resultCopy.electricity, emissions.electricity_kwh],
    [resultCopy.diesel, emissions.diesel_l],
    [resultCopy.process, emissions.process],
  ] : [];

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
        <DashboardSidebar active="report" labels={shell} />
        <main className="rp-main">
          <div className="rp-head">
            <h1>{t.title}</h1>
            <p>{t.description}</p>
          </div>

          <AnalysisTabs active="report" analysisId={analysisId} labels={copy.analysisTabs} />

          {loading && <p className="rp-message" role="status">{resultCopy.loading}</p>}
          {error && <p className="rp-message error" role="alert">{error}</p>}
          {!analysisId && (
            <section className="rp-card rp-message">
              <p>{t.selectAnalysis}</p>
              <Link to="/history">{resultCopy.history}</Link>
            </section>
          )}

          {analysis && (
            <>
              <p className="rp-meta">
                {analysis.filename} · {formatNumber(analysis.monthsCount, locale, 0)} {t.monthsLabel}
              </p>

              <section className="rp-card rp-report-section">
                <div className="rp-body">
                  <h2>{resultCopy.latestMonth}</h2>
                  <p className="rp-total">{formatNumber(emissions?.total, locale)} tCO₂e</p>
                  <div className="rp-report-grid">
                    {reportMetrics.map(([label, value]) => (
                      <article className="rp-metric" key={label}>
                        <span>{label}</span>
                        <strong>{formatNumber(value, locale)} tCO₂e</strong>
                      </article>
                    ))}
                  </div>
                </div>
              </section>

              <section className="rp-card rp-report-section">
                <div className="rp-body">
                  <h2>{resultCopy.anomalies} ({formatNumber(alerts.length, locale, 0)})</h2>
                  {alerts.length === 0 ? (
                    <p className="rp-empty">{resultCopy.noAnomalies}</p>
                  ) : (
                    <div className="rp-scroll">
                      <table className="rp-table">
                        <thead><tr>{resultCopy.anomalyColumns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
                        <tbody>
                          {alerts.map((alert, index) => (
                            <tr key={`${alert.month}-${alert.source}-${index}`}>
                              <td>{formatMonth(alert.month, locale)}</td>
                              <td>{resultCopy.sources[alert.source] || alert.source}</td>
                              <td>{formatNumber(alert.expected, locale)}</td>
                              <td>{formatNumber(alert.actual, locale)}</td>
                              <td>{formatNumber(alert.excess_pct, locale)}%</td>
                              <td>{formatNumber(alert.excess_cost_da, locale, 0)} DA</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {alerts.map((alert, index) => alert.advice?.text && (
                    <p className="rp-advice" key={`${alert.month}-advice-${index}`}>
                      <strong>{formatMonth(alert.month, locale)} · {resultCopy.advice}:</strong> {alert.advice.text}
                    </p>
                  ))}
                </div>
              </section>

              <section className="rp-card rp-report-section">
                <div className="rp-body">
                  <h2>{resultCopy.recommendations}</h2>
                  {recommendations.length === 0 ? (
                    <p className="rp-empty">{resultCopy.noRecommendations}</p>
                  ) : (
                    <div className="rp-scroll">
                      <table className="rp-table">
                        <thead><tr>{resultCopy.recommendationColumns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
                        <tbody>
                          {recommendations.map((item) => (
                            <tr key={item.id}>
                              <td>{item.name}</td>
                              <td>{formatNumber(item.co2_avoided_t, locale)} tCO₂e</td>
                              <td>{formatNumber(item.savings_da_year, locale, 0)} DA</td>
                              <td>{formatNumber(item.investment_da, locale, 0)} DA</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>

              <section className="rp-card rp-report-section">
                <div className="rp-body">
                  <h2>{resultCopy.wasteHeatTitle}</h2>
                  {analysis.wasteHeat ? (
                    <div className="rp-report-grid">
                      <article className="rp-metric">
                        <span>{resultCopy.wasteHeat.electricity}</span>
                        <strong>{formatNumber(analysis.wasteHeat.electricity_gwh_year, locale)} GWh{resultCopy.perYear}</strong>
                        <small>{formatNumber(analysis.wasteHeat.power_mw, locale)} MW</small>
                      </article>
                      <article className="rp-metric">
                        <span>{resultCopy.wasteHeat.co2}</span>
                        <strong>{formatNumber(analysis.wasteHeat.co2_avoided_t_year, locale, 0)} t{resultCopy.perYear}</strong>
                      </article>
                      <article className="rp-metric">
                        <span>{resultCopy.wasteHeat.savings}</span>
                        <strong>{formatNumber(analysis.wasteHeat.savings_da_year / 1e6, locale)} M DA{resultCopy.perYear}</strong>
                      </article>
                      <article className="rp-metric">
                        <span>{resultCopy.wasteHeat.investment}</span>
                        <strong>
                          {formatNumber(analysis.wasteHeat.investment_da_range[0] / 1e6, locale)}–{formatNumber(analysis.wasteHeat.investment_da_range[1] / 1e6, locale)} M DA
                        </strong>
                        <small>
                          {resultCopy.returnLabel} {analysis.wasteHeat.payback_years_range
                            ? `${formatNumber(analysis.wasteHeat.payback_years_range[0], locale)}–${formatNumber(analysis.wasteHeat.payback_years_range[1], locale)} ${resultCopy.years}`
                            : "—"}
                        </small>
                      </article>
                    </div>
                  ) : (
                    <p className="rp-empty">
                      {analysis.wasteHeatError ? resultCopy.wasteHeatFailed : resultCopy.wasteHeatUnavailable}
                    </p>
                  )}
                </div>
              </section>

              {analysis.monthly?.length > 0 && (
                <section className="rp-card rp-report-section">
                  <div className="rp-body">
                    <h2>{t.trendTitle}</h2>
                    <div className="rp-scroll">
                      <table className="rp-table">
                        <thead><tr>{t.trendColumns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
                        <tbody>
                          {analysis.monthly.map((month) => (
                            <tr key={month.month}>
                              <td>{formatMonth(month.month, locale)}</td>
                              <td>{formatNumber(month.totalT, locale)} tCO₂e</td>
                              <td>{formatNumber(month.gasT, locale)} tCO₂e</td>
                              <td>{formatNumber(month.electricityT, locale)} tCO₂e</td>
                              <td>{formatNumber(month.dieselT, locale)} tCO₂e</td>
                              <td>{formatNumber(month.processT, locale)} tCO₂e</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              )}

              <div className="rp-actions">
                <button type="button" className="rp-btn primary" onClick={downloadPdf}>
                  <Ico n="download" size={18} />{t.downloadPdf}
                </button>
                <button type="button" className="rp-btn" onClick={exportCsv}>
                  <Ico n="external" size={17} />{t.exportCsv}
                </button>
                <Link className="rp-btn" to={`/results/cement/${encodeURIComponent(analysis.id)}`}>
                  <Ico n="file" size={17} />{t.viewResults}
                </Link>
              </div>
              <p className="rp-foot">
                <Ico n="info" size={15} />
                {resultCopy.note}
              </p>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
