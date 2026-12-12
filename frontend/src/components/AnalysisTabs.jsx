import { Link } from "react-router-dom";
import "./AnalysisTabs.css";

const TABS = [
  { key: "results", href: "/results" },
  { key: "simulator", href: "/simulator" },
  { key: "report", href: "/report" },
];

export default function AnalysisTabs({ active, labels, analysisId }) {
  return (
    <nav className="at-tabs" aria-label={labels.ariaLabel}>
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          to={analysisId
            ? tab.key === "results"
              ? `/results/cement/${encodeURIComponent(analysisId)}`
              : `${tab.href}?analysisId=${encodeURIComponent(analysisId)}`
            : tab.href}
          className={tab.key === active ? "on" : ""}
          aria-current={tab.key === active ? "page" : undefined}
        >
          {labels[tab.key]}
        </Link>
      ))}
    </nav>
  );
}