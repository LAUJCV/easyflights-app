import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // cada vez que cambia la ruta, vuelve al tope
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;
