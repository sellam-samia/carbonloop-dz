/** Pictogramme CarbonLoop : deux feuilles. Utilisé par le Logo et le Hero. */
export default function LeafIcon({ size = 34, className }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M22 45C6 43 2 27 6 11c14 2 22 14 16 34Z" fill="#1f8a6e" />
      <path d="M26 45c2-12 8-20 18-24 2 14-4 24-18 24Z" fill="#0f5a46" />
    </svg>
  );
}
