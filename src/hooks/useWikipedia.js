import { useState, useEffect } from 'react';
import { getWikipediaInfo } from '../services/wikipediaApi';

/**
 * Hook pour récupérer les données Wikipedia d'un livre.
 * Se lance automatiquement quand le titre change.
 * Ne bloque jamais le rendu de la page même en cas d'erreur.
 */
function useWikipedia(bookTitle, authorName) {
  const [wikiData, setWikiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Pas de recherche si on n'a pas de titre
    if (!bookTitle || bookTitle.trim().length === 0) {
      setWikiData(null);
      return;
    }

    let isCancelled = false;

    async function fetchWikiData() {
      setLoading(true);
      setError(null);

      try {
        const data = await getWikipediaInfo(bookTitle, authorName);

        if (!isCancelled) {
          setWikiData(data);
        }
      } catch (err) {
        if (!isCancelled) {
          setError('Impossible de charger les informations Wikipedia.');
          setWikiData(null);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchWikiData();

    // Cleanup pour éviter les mises à jour sur un composant démonté
    return () => {
      isCancelled = true;
    };
  }, [bookTitle, authorName]);

  return { wikiData, loading, error };
}

export default useWikipedia;
