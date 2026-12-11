import { useRef, useState } from "react";
import "../DashboardPage/DashboardPage.css"; // header + sidebar (classes .dash, .d-top, .d-side...)
import "./ImportPage.css";

const USER = "Imene Yaddaden";
const MAX_SIZE = 10 * 1024 * 1024; // 10 Mo
const ALLOWED = ["zip", "csv", "xlsx", "xls"];

const FIELDS = [
  "Code usine",
  "Année",
  "Consommation",
  "Émissions CO₂",
  "Coût énergétique",
  "Secteur",
];

const SAMPLE_CSV =
  "code_usine,annee,consommation,emissions_co2,cout_energetique,secteur\n" +
  "DZ-001,2025,41500,1575,3200000,Industrie\n";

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

export default function ImportPage() {
  const [lang, setLang] = useState("fr");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const validate = (f) => {
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (!ALLOWED.includes(ext)) return "Format non accepté (.csv, .xlsx, .xls, .zip).";
    if (f.size > MAX_SIZE) return "Le fichier dépasse la taille maximale de 10 Mo.";
    return "";
  };

  const pickFile = (f) => {
    if (!f) return;
    const err = validate(f);
    setError(err);
    setStatus("");
    setFile(err ? null : f);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files?.[0]);
  };

  const useSample = () =>
    pickFile(new File([SAMPLE_CSV], "exemple_donnees.csv", { type: "text/csv" }));

  const analyze = () => {
    if (!file) return;
    setStatus("L’analyse sera disponible après la connexion du service backend.");
  };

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
          <Ico n="home" size={22} /> <span>Mon entreprise</span> <i>›</i> <strong>Importer des données</strong>
        </nav>
        <div className="d-right">
          <div className="d-lang">
            {["en", "fr"].map((c) => (
              <button key={c} type="button" aria-pressed={lang === c} onClick={() => setLang(c)}>
                {c.toUpperCase()}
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

      <div className="d-body">
        <aside className="d-side">
          <p className="d-group">ACCUEIL</p>
          <a className="d-link" href="/dashboard"><Ico n="home" size={22} />Tableau de bord</a>
          <a className="d-link" href="/profile"><Ico n="building" size={22} />Profil</a>
          <p className="d-group">DONNÉES</p>
          <a className="d-link on" href="/import"><Ico n="upload" size={22} />Importer des données</a>
          <a className="d-link" href="/history"><Ico n="history" size={22} />Historique</a>
        </aside>

        <main className="imp-main">
          <div className="imp-head">
            <h1>Importer des données</h1>
            <p>Chargez vos fichiers pour analyser vos données.</p>
          </div>

          <section className="imp-grid">
            {/* 1 - Choisir le fichier */}
            <article className="imp-card">
              <h2><span className="imp-num">1</span>Choisir le fichier</h2>

              <div
                className={`imp-drop${dragging ? " drag" : ""}${file ? " has-file" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                <input
                  ref={inputRef}
                  type="file"
                  hidden
                  accept=".zip,.csv,.xlsx,.xls"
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
                      <span>{(file.size / 1024).toFixed(1)} Ko</span>
                    </div>
                    <button type="button" aria-label="Retirer le fichier"
                      onClick={() => { setFile(null); inputRef.current.value = ""; }}>
                      <Ico n="close" size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    <Ico n="upload" size={40} />
                    <p>Glissez un fichier ici ou</p>
                    <p>
                      <button type="button" className="imp-link" onClick={() => inputRef.current.click()}>
                        parcourir vos fichiers
                      </button>{" "}
                      • ZIP, CSV, XLSX, XLS
                    </p>
                  </>
                )}
              </div>

              {error && <p className="imp-error" role="alert">{error}</p>}
              {status && <p className="imp-status" role="status">{status}</p>}

              <button type="button" className="imp-outline" onClick={useSample}>
                <Ico n="folder" size={16} fill="currentColor" />
                Choisir un fichier d’exemple
              </button>
            </article>

            {/* 2 - Créer le fichier */}
            <article className="imp-card">
              <h2><span className="imp-num">2</span>Créer le fichier</h2>
              <table className="imp-table">
                <tbody>
                  {FIELDS.map((f, i) => (
                    <tr key={f}>
                      <td>Champ {i + 1}</td>
                      <td>{f}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="imp-note">
                <Ico n="info" size={16} />
                Assurez-vous que votre fichier respecte le format attendu pour éviter les erreurs d’importation.
              </p>
            </article>
          </section>

          {/* 3 - Lancer l'analyse */}
          <section className="imp-card imp-run">
            <h2><span className="imp-num">3</span>Lancer l’analyse des données</h2>
            <p>Une fois votre fichier prêt, cliquez sur le bouton pour démarrer l’analyse.</p>
            <button type="button" className="imp-analyze" disabled={!file} onClick={analyze}>
              <Ico n="play" size={14} fill="currentColor" />
              Analyser les données
            </button>
          </section>

          <p className="imp-footer">
            <Ico n="info" size={14} />
            Formats acceptés : .zip, .csv, .xlsx, .xls <span>|</span> Taille maximale : 10 Mo
          </p>
        </main>
      </div>
    </div>
  );
}