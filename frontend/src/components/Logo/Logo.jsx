import { Link } from 'react-router-dom';
import LeafIcon from '../LeafIcon/LeafIcon';
import './Logo.css';

/** size : 'md' (navbar) | 'lg' (footer) */
export default function Logo({ size = 'md' }) {
  const iconSize = size === 'lg' ? 52 : 34;

  return (
    <Link to="/" className={`logo logo--${size}`} aria-label="CARBONLOOP DZ">
      <LeafIcon size={iconSize} />
      <span className="logo__text">
        CARBONLOOP <span className="logo__accent">DZ</span>
      </span>
    </Link>
  );
}
