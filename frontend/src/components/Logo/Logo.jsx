import { Link } from 'react-router-dom';
import brandLogo from '../../assets/Marque CarbonLoop DZ.svg';
import './Logo.css';

/** size : 'md' (navbar) | 'lg' (footer) */
export default function Logo({ size = 'md' }) {
  return (
    <Link to="/" className={`logo logo--${size}`} aria-label="CARBONLOOP DZ">
      <img className="logo__image" src={brandLogo} alt="" />
    </Link>
  );
}
