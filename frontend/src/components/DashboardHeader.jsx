import { useEffect, useState } from "react";
import Logo from "./Logo/Logo";
import SidebarToggle from "./SidebarToggle.jsx";
import { apiRequest } from "../services/api";

const USER_ICON = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0";
const CHEVRON_ICON = "m6 9 6 6 6-6";

function HeaderIcon({ path, size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export default function DashboardHeader({
  lang, onLangChange, sidebarExpanded, onSidebarToggle, labels,
}) {
  const [companyName, setCompanyName] = useState("");

  useEffect(() => {
    let active = true;

    apiRequest("/company")
      .then((company) => {
        if (active) setCompanyName(company?.name || "");
      })
      .catch(() => {
        if (active) setCompanyName("");
      });

    return () => {
      active = false;
    };
  }, []);

  const displayName = companyName || (lang === "fr" ? "Mon compte" : "My account");

  return (
    <header className="d-top">
      <div className="d-brand">
        <Logo size="md" />
        <SidebarToggle expanded={sidebarExpanded} onToggle={onSidebarToggle} labels={labels} />
      </div>
      <div className="d-right">
        <div className="d-lang">
          {["en", "fr"].map((code) => (
            <button key={code} type="button" aria-pressed={lang === code} onClick={() => onLangChange(code)}>
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <button type="button" className="d-user" aria-label={displayName}>
          <span className="d-avatar"><HeaderIcon path={USER_ICON} size={16} /></span>
          <span className="d-user-name">{displayName}</span>
          <HeaderIcon path={CHEVRON_ICON} size={14} />
        </button>
      </div>
    </header>
  );
}
