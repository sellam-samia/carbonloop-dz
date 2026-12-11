import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Fait défiler vers #apropos / #contact après un changement de page, sinon remonte en haut. */
export default function ScrollToHash() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [location]);

  return null;
}
