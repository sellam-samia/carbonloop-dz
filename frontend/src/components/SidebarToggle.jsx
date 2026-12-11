export default function SidebarToggle({ expanded, onToggle, labels }) {
  return (
    <button
      type="button"
      className="d-menu-toggle"
      aria-label={expanded ? labels.hideSidebar : labels.showSidebar}
      aria-expanded={expanded}
      aria-controls="dashboard-sidebar"
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M3 6h18M3 12h18M3 18h18" />
      </svg>
    </button>
  );
}
