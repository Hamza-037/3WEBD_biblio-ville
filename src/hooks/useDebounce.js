import { useState, useEffect } from 'react';

/**
 * Hook personnalisé pour retarder la mise à jour d'une valeur.
 * Très utile pour la recherche en temps réel : on attend que l'utilisateur
 * ait fini de taper avant de lancer la requête API.
 * 
 * Par défaut on attend 400ms, c'est un bon compromis entre réactivité et performance.
 */
function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // On annule le timer précédent à chaque nouvelle frappe
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
