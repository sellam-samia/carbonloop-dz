import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../services/api";

const ICONS = {
  home: "M3 11 12 3l9 8M5 9.5V21h14V9.5M10 21v-6h4v6",
  profile: "M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2",
  import: "M7 18a5 5 0 0 1-1-9.9A6 6 0 0 1 18 9a4 4 0 0 1 0 9M12 12v8m0-8-3 3m3-3 3 3",
  history: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2",
};

const LINKS = [
  { key: "dashboard", href: "/dashboard", icon: "home" },
  { key: "profile", href: "/profile", icon: "profile" },
  { key: "import", href: "/import", icon: "import" },
  { key: "history", href: "/history", icon: "history" },
];

function NavIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function DashboardSidebar({ active, labels, onHoverChange, onFocusChange }) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const cancelRef = useRef(null);

  const text = {
    title: labels.logoutTitle || "Se déconnecter ?",
    message: labels.logoutMessage || "Voulez-vous vraiment vous déconnecter ?",
    confirm: labels.logoutConfirm || "Confirmer",
    cancel: labels.logoutCancel || "Annuler",
  };

  const closeConfirm = () => {
    if (!loggingOut) setConfirmOpen(false);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout().catch(() => {});
    setLoggingOut(false);
    setConfirmOpen(false);
    navigate('/connexion', { replace: true });
  };

  useEffect(() => {
    if (!confirmOpen) return undefined;
    cancelRef.current?.focus();

    const onKey = (event) => {
      if (event.key === "Escape") closeConfirm();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmOpen, loggingOut]);

  return (
    <>
      <aside id="dashboard-sidebar" className="d-side">
        {LINKS.map((link) => (
          <a
            key={link.key}
            className={`d-link${active === link.key ? " on" : ""}`}
            href={link.href}
            aria-current={active === link.key ? "page" : undefined}
            title={labels[link.key]}
          >
            <NavIcon name={link.icon} />{labels[link.key]}
          </a>
        ))}
        <button
          type="button"
          className="d-link d-logout"
          onClick={() => setConfirmOpen(true)}
          title={labels.logout}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 17l5-5-5-5M15 12H3M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
          </svg>
          {labels.logout}
        </button>
      </aside>

      {confirmOpen && (
        <div className="confirm-backdrop" onClick={closeConfirm}>
          <div
            className="confirm-card"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            aria-describedby="logout-message"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="logout-title">{text.title}</h2>
            <p id="logout-message">{text.message}</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="confirm-btn confirm-cancel"
                ref={cancelRef}
                onClick={closeConfirm}
                disabled={loggingOut}
              >
                {text.cancel}
              </button>
              <button
                type="button"
                className="confirm-btn confirm-ok"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {text.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
