import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calculator, Coins, FileText, Leaf, Play, Zap } from "lucide-react";
import { getCementAnalysis } from "../../services/cementAnalysisHistory";
import AnalysisTabs from "../../components/AnalysisTabs.jsx";
import "../DashboardPage/DashboardPage.css";
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import DashboardHeader from "../../components/DashboardHeader.jsx";
import "./CementResults.css";

const EMPTY_ALERTS = [];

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

export default function CementResultsPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle, copy,
}) {
  const { analysisId } = useParams();
  const t = copy.cementResults;
  const shell = copy.shell;
  const locale = lang === "fr" ? "fr-FR" : "en-US";
  const [stored, setStored] = useState({ id: "", analysis: null, error: "" });

  useEffect(() => {
    let active = true;
    getCementAnalysis(analysisId)
      .then((analysis) => {
        if (active) {
          setStored({
            id: analysisId,
            analysis: analysis || null,
            error: analysis ? "" : t.loadFailed,
          });
        }
      })
      .catch(() => {
        if (active) setStored({ id: analysisId, analysis: null, error: t.loadFailed });
      });
    return () => { active = false; };
  }, [analysisId, t.loadFailed]);

  const analysis = stored.id === analysisId ? stored.analysis : null;
  const error = stored.id === analysisId ? stored.error : "";
  const loading = stored.id !== analysisId;
  const result = analysis?.result;
  const emissions = result?.latest_month_co2;
  const alerts = result?.alerts ?? EMPTY_ALERTS;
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
        <DashboardSidebar active="results" labels={shell} />
        <main className="cr-main">
          <div className="cr-head">
            <h1>{t.title}</h1>
            {analysis && (
              <p>{analysis.filename} · {analysis.monthsCount} {t.months}</p>
            )}
          </div>
          {analysis && <AnalysisTabs active="results" analysisId={analysis.id} labels={copy.analysisTabs} />}

          {loading && <p className="cr-message" role="status">{t.loading}</p>}
          {error && <p className="cr-message error" role="alert">{error}</p>}

          {analysis && !loading && (
            <>
              <section className="cr-card">
                <h2>{t.latestMonth}</h2>
                <p className="cr-total">{formatNumber(emissions?.total, locale)} tCO₂e</p>
                <div className="cr-metrics">
                  {[
                    [t.gas, emissions?.gas_m3],
                    [t.electricity, emissions?.electricity_kwh],
                    [t.diesel, emissions?.diesel_l],
                    [t.process, emissions?.process],
                  ].map(([label, value]) => (
                    <article className="cr-metric" key={label}>
                      <span>{label}</span>
                      <strong>{formatNumber(value, locale)} tCO₂e</strong>
                    </article>
                  ))}
                </div>
              </section>

              <section className="cr-card">
                <h2>{t.anomalies} ({alerts.length})</h2>
                {alerts.length === 0 ? (
                  <p className="cr-empty">{t.noAnomalies}</p>
                ) : (
                  <>
                    <div className="cr-scroll">
                      <table className="cr-table">
                        <thead>
                          <tr>{t.anomalyColumns.map((column) => <th key={column}>{column}</th>)}</tr>
                        </thead>
                        <tbody>
                          {alerts.map((alert, index) => (
                            <tr key={`${alert.month}-${alert.source}-${index}`}>
                              <td>{formatMonth(alert.month, locale)}</td>
                              <td>{t.sources[alert.source] || alert.source}</td>
                              <td>{formatNumber(alert.expected, locale)}</td>
                              <td>{formatNumber(alert.actual, locale)}</td>
                              <td>{formatNumber(alert.excess_pct, locale)}%</td>
                              <td>{formatNumber(alert.excess_cost_da, locale, 0)} DA</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {alerts.map((alert, index) => alert.advice?.text && (
                      <p className="cr-advice" key={`${alert.month}-advice-${index}`}>
                        <strong>{formatMonth(alert.month, locale)} · {t.advice}:</strong> {alert.advice.text}
                      </p>
                    ))}
                  </>
                )}
              </section>

              <section className="cr-card">
                <h2>{t.recommendations}</h2>
                {recommendations.length === 0 ? (
                  <p className="cr-empty">{t.noRecommendations}</p>
                ) : (
                  <div className="cr-scroll">
                    <table className="cr-table">
                      <thead>
                        <tr>{t.recommendationColumns.map((column) => <th key={column}>{column}</th>)}</tr>
                      </thead>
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
              </section>
              <section className="cr-card cr-heat">
                <h2><span className="cr-heat-mark"><Leaf size={16} /></span>4. {t.wasteHeatTitle}</h2>
                {analysis.wasteHeat ? (
                  <div className="cr-heat-grid">
                    <article className="cr-heat-tile">
                      <Zap size={18} aria-hidden="true" />
                      <div>
                        <span>{t.wasteHeat.electricity}</span>
                        <strong>{formatNumber(analysis.wasteHeat.electricity_gwh_year, locale)} GWh{t.perYear}</strong>
                        <small>{formatNumber(analysis.wasteHeat.power_mw, locale)} MW</small>
                      </div>
                    </article>
                    <article className="cr-heat-tile">
                      <Leaf size={18} aria-hidden="true" />
                      <div>
                        <span>{t.wasteHeat.co2}</span>
                        <strong>{formatNumber(analysis.wasteHeat.co2_avoided_t_year, locale, 0)} t{t.perYear}</strong>
                      </div>
                    </article>
                    <article className="cr-heat-tile">
                      <Coins size={18} aria-hidden="true" />
                      <div>
                        <span>{t.wasteHeat.savings}</span>
                        <strong>{formatNumber(analysis.wasteHeat.savings_da_year / 1e6, locale)} M DA{t.perYear}</strong>
                      </div>
                    </article>
                    <article className="cr-heat-tile">
                      <Calculator size={18} aria-hidden="true" />
                      <div>
                        <span>{t.wasteHeat.investment}</span>
                        <strong>
                          {formatNumber(analysis.wasteHeat.investment_da_range[0] / 1e6, locale)}–{formatNumber(analysis.wasteHeat.investment_da_range[1] / 1e6, locale)} M DA
                        </strong>
                        <small>
                          {t.returnLabel} {analysis.wasteHeat.payback_years_range
                            ? `${formatNumber(analysis.wasteHeat.payback_years_range[0], locale)}–${formatNumber(analysis.wasteHeat.payback_years_range[1], locale)} ${t.years}`
                            : "—"}
                        </small>
                      </div>
                    </article>
                  </div>
                ) : (
                  <p className="cr-empty" role={analysis.wasteHeatError ? "alert" : "status"}>
                    {analysis.wasteHeatError ? t.wasteHeatFailed : t.wasteHeatUnavailable}
                  </p>
                )}
              </section>
              <div className="cr-actions">
                <Link className="cr-action primary" to="/simulator"><Play size={14} fill="currentColor" />{t.simulator}</Link>
                <Link className="cr-action" to={`/report?analysisId=${encodeURIComponent(analysis.id)}`}><FileText size={16} />{t.report}</Link>
              </div>
              <div className="cr-footer">
                <p>{t.note}</p>
                <Link to="/history">{t.history}</Link>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
