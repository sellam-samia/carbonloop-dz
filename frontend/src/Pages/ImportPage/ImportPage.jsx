import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeCementCsv, estimateCementWasteHeat } from "../../services/cementAnalytics";
import { saveCementAnalysis } from "../../services/cementAnalysisHistory";
import "../DashboardPage/DashboardPage.css"; // header + sidebar (classes .dash, .d-top, .d-side...)
import DashboardSidebar from "../../components/DashboardSidebar.jsx";
import DashboardHeader from "../../components/DashboardHeader.jsx";
import "./ImportPage.css";

const MAX_SIZE = 10 * 1024 * 1024; // 10 Mo
const ALLOWED = ["csv"];

const CEMENT_COLUMNS = "month,production_t,clinker_t,gas_m3,electricity_kwh,diesel_l";
const SAMPLE_CSV = `${CEMENT_COLUMNS}\n${Array.from({ length: 25 }, (_, index) => {
  const date = new Date(Date.UTC(2024, index, 1));
  const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  const production = 70000 + ((index * 1739) % 12000);
  const gas = index === 24 ? production * 90 : production * 70 + (index % 3) * 3000;
  return `${month},${production},${Math.round(production * 0.78)},${gas},${production * 105},${Math.round(production * 0.7)}`;
}).join("\n")}\n`;

const P = {
  home: "M3 11 12 3l9 8M5 9.500V21h14V9.500M10 21v-6h4v6",
  building: "M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2",
  upload: "M7 18a5 5 0 0 1-1-9.900A6 6 0 0 1 18 9a4 4 0 0 1 0 9M12 12v8m0-8-3 3m3-3 3 3",
  history: "M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3 2",
  chevron: "m6 9 6 6 6-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  play: "M7 4v16l13-8z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
  file: "M7 3h8l4 4v14H7zM15 3v4h4",
  close: "M6 6l12 12M18 6 6 18",
};

const Ico = ({ n, size = 18, fill = "none" }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={fill} stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[n]} />
  </svg>
);

function getMonthlyCementData(csvText) {
  const lines = csvText.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((header) => header.trim());
  const index = Object.fromEntries(headers.map((header, position) => [header, position]));
  const rows = [];

  for (const line of lines.slice(1)) {
    const cells = line.split(',').map((cell) => cell.trim());
    const month = cells[index.month];
    if (!month) continue;

    const production = Number(cells[index.production_t]);
    const clinker = Number(cells[index.clinker_t]);
    const gas = Number(cells[index.gas_m3]);
    const electricity = Number(cells[index.electricity_kwh]);
    const diesel = Number(cells[index.diesel_l]);
    if (![production, clinker, gas, electricity, diesel].every(Number.isFinite)) continue;

    const gasT = gas * 1.95 / 1000;
    const electricityT = electricity * 0.55 / 1000;
    const dieselT = diesel * 2.68 / 1000;
    const processT = clinker * 0.52;

    rows.push({
      month,
      totalT: Number((gasT + electricityT + dieselT + processT).toFixed(3)),
      gasT: Number(gasT.toFixed(3)),
      electricityT: Number(electricityT.toFixed(3)),
      dieselT: Number(dieselT.toFixed(3)),
      processT: Number(processT.toFixed(3)),
      isAnomaly: false,
    });
  }

  return rows.sort((a, b) => a.month.localeCompare(b.month)).slice(-12);
}

export default function ImportPage({
  lang, onLangChange, sidebarExpanded, onSidebarToggle,
  copy,
}) {
  const shell = copy.shell;
  const t = copy.import;
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const validate = (f) => {
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (!ALLOWED.includes(ext)) return "format";
    if (f.size > MAX_SIZE) return "size";
    return "";
  };

  const pickFile = (f) => {
    if (!f) return;
    const err = validate(f);
    setError(err);
    setRequestError("");
    setFile(err ? null : f);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files?.[0]);
  };

  const useSample = () =>
    pickFile(new File([SAMPLE_CSV], "exemple_ciment.csv", { type: "text/csv" }));

  const analyze = async () => {
    if (!file || submitting) return;
    setSubmitting(true);
    setRequestError("");
    try {
      const csvText = await file.text();
      const result = await analyzeCementCsv(file, lang === "fr" ? "French" : "English");
      let wasteHeat = null;
      let wasteHeatError = false;
      try {
        wasteHeat = await estimateCementWasteHeat(file);
      } catch {
        wasteHeatError = true;
      }
      const monthsCount = Math.max(0, csvText.trim().split(/\r?\n/).length - 1);
      const monthly = getMonthlyCementData(csvText);
      const analysisId = await saveCementAnalysis({
        filename: file.name,
        monthsCount,
        monthly,
        result,
        wasteHeat,
        wasteHeatError,
      });
      navigate(`/results/cement/${analysisId}`);
    } catch (analysisError) {
      setRequestError(
        analysisError instanceof Error ? analysisError.message : t.requestFailed
      );
    } finally {
      setSubmitting(false);
    }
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
          active="import"
          labels={shell}
        />

        <main className="imp-main">
          <div className="imp-head">
            <h1>{t.title}</h1>
            <p>{t.description}</p>
          </div>

          <section className="imp-grid">
            {/* 1 - Choisir le fichier */}
            <article className="imp-card">
              <h2><span className="imp-num">1</span>{t.chooseFile}</h2>

              <div
                className={`imp-drop${dragging ? " drag" : ""}${file ? " has-file" : ""}`}
                onClick={() => !file && inputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                <input
                  ref={inputRef}
                  type="file"
                  hidden
                  accept=".csv,text/csv"
                  aria-label={t.chooseFile}
                  onChange={(e) => {
                    pickFile(e.target.files?.[0]);
                    e.currentTarget.value = "";
                  }}
                />
                {file ? (
                  <div className="imp-file">
                    <Ico n="file" size={28} />
                    <div>
                      <strong>{file.name}</strong>
                      <span>{(file.size / 1024).toFixed(1)} {t.fileSizeUnit}</span>
                    </div>
                    <button type="button" aria-label={t.removeFile}
                      onClick={() => {
                        setFile(null);
                        setError("");
                        setRequestError("");
                        inputRef.current.value = "";
                      }}>
                      <Ico n="close" size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    <Ico n="upload" size={40} />
                    <p>{t.dropPrompt}</p>
                    <p>
                      <button type="button" className="imp-link" onClick={() => inputRef.current.click()}>
                        {t.browse}
                      </button>{" "}
                      • {t.formatsInline}
                    </p>
                  </>
                )}
              </div>

              {error && <p className="imp-error" role="alert">{t.errors[error]}</p>}
              {requestError && <p className="imp-error" role="alert">{requestError}</p>}

              <button type="button" className="imp-outline" onClick={useSample}>
                <Ico n="folder" size={16} fill="currentColor" />
                {t.sample}
              </button>
            </article>

            {/* 2 - Créer le fichier */}
            <article className="imp-card">
              <h2><span className="imp-num">2</span>{t.createFile}</h2>
              <table className="imp-table">
                <tbody>
                  {t.fields.map((field, i) => (
                    <tr key={field}>
                      <td>{t.fieldNumber} {i + 1}</td>
                      <td>{field}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="imp-note">
                <Ico n="info" size={16} />
                {t.formatNote}
              </p>
            </article>
          </section>

          {/* 3 - Lancer l'analyse */}
          <section className="imp-card imp-run">
            <h2><span className="imp-num">3</span>{t.analyzeTitle}</h2>
            <p>{t.analyzeDescription}</p>
            <button type="button" className="imp-analyze" disabled={!file || submitting} onClick={analyze}>
              <Ico n="play" size={14} fill="currentColor" />
              {submitting ? t.processing : t.analyze}
            </button>
          </section>

          <p className="imp-footer">
            <Ico n="info" size={14} />
            {t.formats} <span>|</span> {t.maxSize}
          </p>
        </main>
      </div>
    </div>
  );
}