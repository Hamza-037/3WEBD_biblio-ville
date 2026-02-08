import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import useBookSearch from '../hooks/useBookSearch';
import BookList from '../components/BookList/BookList';
import Pagination from '../components/Pagination/Pagination';
import Loader from '../components/Loader/Loader';
import ErrorMessage from '../components/ErrorMessage/ErrorMessage';
import { formatNumber } from '../utils/formatters';

/**
 * Page des résultats de recherche rapide.
 * Récupère le paramètre "q" de l'URL et lance la recherche.
 * Gère la pagination via les paramètres URL.
 */
function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { results, loading, error, search } = useBookSearch();

  // Lance la recherche quand les paramètres changent
  useEffect(() => {
    if (query.trim().length >= 2) {
      search(query, page);
    }
  }, [query, page, search]);

  // Changement de page : on met à jour l'URL
  const handlePageChange = (newPage) => {
    setSearchParams({ q: query, page: String(newPage) });
    // Scroll en haut de la page pour le confort de lecture
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Si la requête est trop courte
  if (!query || query.trim().length < 2) {
    return (
      <div className="search-results-page">
        <h1>Recherche</h1>
        <p className="search-results-query">
          Veuillez saisir au moins 2 caractères pour lancer une recherche.
        </p>
      </div>
    );
  }

  return (
    <div className="search-results-page">
      <h1>Résultats de recherche</h1>
      <p className="search-results-query">
        {results.numFound > 0
          ? `${formatNumber(results.numFound)} résultats pour « ${query} »`
          : `Recherche en cours pour « ${query} »...`}
      </p>

      {error && <ErrorMessage message={error} />}
      {loading && <Loader text="Recherche en cours..." />}

      {!loading && !error && (
        <>
          <BookList
            books={results.docs}
            emptyMessage={`Aucun livre trouvé pour « ${query} ». Essayez avec d'autres mots-clés.`}
          />

          {results.docs.length > 0 && (
            <Pagination
              currentPage={page}
              totalPages={results.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
}

export default SearchResults;
