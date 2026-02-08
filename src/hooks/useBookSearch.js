import { useState, useEffect, useCallback } from 'react';
import { searchBooks, advancedSearch } from '../services/openLibraryApi';

/**
 * Hook qui encapsule toute la logique de recherche de livres.
 * Gère les états loading/error/data pour qu'on n'ait pas à
 * répéter cette logique dans chaque composant.
 */
function useBookSearch() {
  const [results, setResults] = useState({ docs: [], numFound: 0, page: 1, totalPages: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Recherche simple par titre
  const search = useCallback(async (query, page = 1) => {
    if (!query || query.trim().length < 2) {
      setResults({ docs: [], numFound: 0, page: 1, totalPages: 0 });
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await searchBooks(query, page);
      setResults(data);
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de la recherche.');
      setResults({ docs: [], numFound: 0, page: 1, totalPages: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  // Recherche avancée avec filtres multiples
  const searchAdvanced = useCallback(async (filters, page = 1) => {
    // On vérifie qu'au moins un filtre est rempli
    const hasFilters = Object.values(filters).some(
      (val) => val && String(val).trim().length > 0
    );

    if (!hasFilters) {
      setError('Veuillez remplir au moins un critère de recherche.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await advancedSearch(filters, page);
      setResults(data);
    } catch (err) {
      setError(err.message || 'Erreur lors de la recherche avancée.');
      setResults({ docs: [], numFound: 0, page: 1, totalPages: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  // Reset complet des résultats
  const clearResults = useCallback(() => {
    setResults({ docs: [], numFound: 0, page: 1, totalPages: 0 });
    setError(null);
  }, []);

  return {
    results,
    loading,
    error,
    search,
    searchAdvanced,
    clearResults,
  };
}

export default useBookSearch;
