import { useState } from 'react';
import useBookSearch from '../hooks/useBookSearch';
import BookList from '../components/BookList/BookList';
import Pagination from '../components/Pagination/Pagination';
import Loader from '../components/Loader/Loader';
import ErrorMessage from '../components/ErrorMessage/ErrorMessage';
import { validateSearchFilters } from '../utils/validators';
import { sanitizeInput } from '../utils/validators';
import { formatNumber } from '../utils/formatters';

// État initial du formulaire (tous les champs vides)
const INITIAL_FILTERS = {
  title: '',
  author: '',
  subject: '',
  yearStart: '',
  yearEnd: '',
  publisher: '',
  language: '',
};

/**
 * Page de recherche avancée avec formulaire multi-critères.
 * Permet de combiner titre, auteur, sujet, période, éditeur et langue.
 * Validation côté client avant d'envoyer la requête.
 */
function AdvancedSearch() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [fieldErrors, setFieldErrors] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);

  const { results, loading, error, searchAdvanced, clearResults } = useBookSearch();

  // Mise à jour d'un champ du formulaire
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    // On efface l'erreur du champ dès qu'il est modifié
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Soumission du formulaire
  const handleSubmit = (e) => {
    e.preventDefault();

    // Nettoyage des valeurs avant validation
    const cleanFilters = {};
    for (const [key, value] of Object.entries(filters)) {
      cleanFilters[key] = sanitizeInput(String(value));
    }

    // Validation des champs
    const errors = validateSearchFilters(cleanFilters);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setCurrentPage(1);
    setHasSearched(true);
    searchAdvanced(cleanFilters, 1);
  };

  // Réinitialisation complète du formulaire
  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setFieldErrors({});
    setHasSearched(false);
    setCurrentPage(1);
    clearResults();
  };

  // Changement de page
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    const cleanFilters = {};
    for (const [key, value] of Object.entries(filters)) {
      cleanFilters[key] = sanitizeInput(String(value));
    }
    searchAdvanced(cleanFilters, newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="advanced-search-page">
      <h1>Recherche avancée</h1>
      <p className="advanced-search-subtitle">
        Affinez votre recherche en combinant plusieurs critères pour trouver
        exactement le livre que vous cherchez.
      </p>

      <form className="search-form" onSubmit={handleSubmit}>
        <div className="search-form-grid">
          {/* Titre */}
          <div className="form-group">
            <label htmlFor="title" className="form-label">Titre</label>
            <input
              id="title"
              name="title"
              type="text"
              className={`form-input ${fieldErrors.title ? 'error' : ''}`}
              value={filters.title}
              onChange={handleChange}
              placeholder="Ex: Les Misérables"
            />
            {fieldErrors.title && <span className="form-error">{fieldErrors.title}</span>}
          </div>

          {/* Auteur */}
          <div className="form-group">
            <label htmlFor="author" className="form-label">Auteur</label>
            <input
              id="author"
              name="author"
              type="text"
              className={`form-input ${fieldErrors.author ? 'error' : ''}`}
              value={filters.author}
              onChange={handleChange}
              placeholder="Ex: Victor Hugo"
            />
          </div>

          {/* Sujet / Catégorie */}
          <div className="form-group">
            <label htmlFor="subject" className="form-label">Sujet / Catégorie</label>
            <input
              id="subject"
              name="subject"
              type="text"
              className={`form-input ${fieldErrors.subject ? 'error' : ''}`}
              value={filters.subject}
              onChange={handleChange}
              placeholder="Ex: Science Fiction, History..."
            />
          </div>

          {/* Éditeur */}
          <div className="form-group">
            <label htmlFor="publisher" className="form-label">Éditeur</label>
            <input
              id="publisher"
              name="publisher"
              type="text"
              className="form-input"
              value={filters.publisher}
              onChange={handleChange}
              placeholder="Ex: Gallimard, Penguin..."
            />
          </div>

          {/* Période (année début / fin) */}
          <div className="form-group">
            <label className="form-label">Période de publication</label>
            <div className="form-row">
              <div className="form-group">
                <input
                  name="yearStart"
                  type="number"
                  className={`form-input ${fieldErrors.yearStart ? 'error' : ''}`}
                  value={filters.yearStart}
                  onChange={handleChange}
                  placeholder="Année début"
                  min="1000"
                  max={new Date().getFullYear()}
                />
                {fieldErrors.yearStart && (
                  <span className="form-error">{fieldErrors.yearStart}</span>
                )}
              </div>
              <div className="form-group">
                <input
                  name="yearEnd"
                  type="number"
                  className={`form-input ${fieldErrors.yearEnd ? 'error' : ''}`}
                  value={filters.yearEnd}
                  onChange={handleChange}
                  placeholder="Année fin"
                  min="1000"
                  max={new Date().getFullYear()}
                />
                {fieldErrors.yearEnd && (
                  <span className="form-error">{fieldErrors.yearEnd}</span>
                )}
              </div>
            </div>
          </div>

          {/* Langue */}
          <div className="form-group">
            <label htmlFor="language" className="form-label">Langue</label>
            <select
              id="language"
              name="language"
              className="form-select"
              value={filters.language}
              onChange={handleChange}
            >
              <option value="">Toutes les langues</option>
              <option value="fre">Français</option>
              <option value="eng">Anglais</option>
              <option value="spa">Espagnol</option>
              <option value="ger">Allemand</option>
              <option value="ita">Italien</option>
              <option value="por">Portugais</option>
              <option value="jpn">Japonais</option>
              <option value="chi">Chinois</option>
              <option value="ara">Arabe</option>
            </select>
          </div>
        </div>

        {/* Erreur générale (aucun champ rempli) */}
        {fieldErrors.general && (
          <ErrorMessage message={fieldErrors.general} />
        )}

        <div className="search-form-actions">
          <button type="button" className="btn btn-secondary" onClick={handleReset}>
            Réinitialiser
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Recherche...' : 'Rechercher'}
          </button>
        </div>
      </form>

      {/* Résultats */}
      {error && <ErrorMessage message={error} />}
      {loading && <Loader text="Recherche avancée en cours..." />}

      {!loading && hasSearched && (
        <>
          {results.numFound > 0 && (
            <div className="results-header">
              <p className="results-count">
                {formatNumber(results.numFound)} résultat(s) trouvé(s)
              </p>
            </div>
          )}

          <BookList
            books={results.docs}
            emptyMessage="Aucun livre ne correspond à vos critères. Essayez de modifier vos filtres."
          />

          {results.docs.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={results.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
}

export default AdvancedSearch;
