import "./AnalysisTabs.css";

const TABS = [
  { key: "results", href: "/results" },
  { key: "simulator", href: "/simulator" },
  { key: "report", href: "/report" },
];

export default function AnalysisTabs({ active, labels }) {
  return (
    <nav className="at-tabs" aria-label={labels.ariaLabel}>
      {TABS.map((tab) => (
        <a
          key={tab.href}
          href={tab.href}
          className={tab.href === active ? "on" : ""}
          aria-current={tab.href === active ? "page" : undefined}
        >
          {labels[tab.key]}
        </a>
      ))}
    </nav>
  );
}