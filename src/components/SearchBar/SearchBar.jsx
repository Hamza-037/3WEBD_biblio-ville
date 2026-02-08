import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useDebounce from '../../hooks/useDebounce';
import { searchBooks, getCoverUrl } from '../../services/openLibraryApi';
import { sanitizeInput } from '../../utils/validators';
import { formatAuthors, extractWorkId } from '../../utils/formatters';

/**
 * Barre de recherche rapide présente dans le header.
 * Affiche un dropdown de suggestions pendant la frappe (avec debounce)
 * et permet de naviguer vers la page de résultats complète.
 */
function SearchBar({ onNavigate }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 350);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  // Recherche des suggestions quand l'utilisateur tape
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    let cancelled = false;

    async function fetchSuggestions() {
      setLoading(true);
      try {
        const data = await searchBooks(debouncedQuery, 1, 6);
        if (!cancelled) {
          setSuggestions(data.docs);
          setShowDropdown(true);
        }
      } catch {
        // En cas d'erreur, on affiche juste rien dans le dropdown
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchSuggestions();
    return () => { cancelled = true; };
  }, [debouncedQuery]);

  // Ferme le dropdown quand on clique en dehors
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Soumission du formulaire : redirige vers la page de résultats
  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanQuery = sanitizeInput(query);
    if (cleanQuery.length >= 2) {
      setShowDropdown(false);
      navigate(`/search?q=${encodeURIComponent(cleanQuery)}`);
      if (onNavigate) onNavigate();
    }
  };

  // Clic sur une suggestion : navigue vers la page du livre
  const handleSuggestionClick = (book) => {
    const workId = extractWorkId(book.key);
    setShowDropdown(false);
    setQuery('');
    navigate(`/book/${workId}`);
    if (onNavigate) onNavigate();
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  // "Voir tous les résultats" dans le dropdown
  const handleViewAll = () => {
    const cleanQuery = sanitizeInput(query);
    if (cleanQuery.length >= 2) {
      setShowDropdown(false);
      navigate(`/search?q=${encodeURIComponent(cleanQuery)}`);
      if (onNavigate) onNavigate();
    }
  };

  return (
    <div className="search-bar-wrapper" ref={wrapperRef}>
      <form onSubmit={handleSubmit}>
        <div className="search-bar-input-group">
          <span className="search-bar-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </span>
          <input
            type="text"
            className="search-bar-input"
            placeholder="Rechercher un livre..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (suggestions.length > 0) setShowDropdown(true);
            }}
            aria-label="Rechercher un livre"
            autoComplete="off"
          />
          {query.length > 0 && (
            <button
              type="button"
              className="search-bar-clear"
              onClick={handleClear}
              aria-label="Effacer la recherche"
            >
              ✕
            </button>
          )}
        </div>
      </form>

      {/* Dropdown de suggestions */}
      {showDropdown && (
        <div className="search-dropdown" role="listbox">
          {loading && (
            <div className="search-dropdown-loading">Recherche en cours...</div>
          )}

          {!loading && suggestions.length === 0 && debouncedQuery.length >= 2 && (
            <div className="search-dropdown-empty">
              Aucun résultat pour « {debouncedQuery} »
            </div>
          )}

          {!loading &&
            suggestions.map((book) => (
              <div
                key={book.key}
                className="search-dropdown-item"
                role="option"
                onClick={() => handleSuggestionClick(book)}
              >
                {book.cover_i ? (
                  <img
                    src={getCoverUrl(book.cover_i, 'S')}
                    alt=""
                    className="search-dropdown-thumb"
                    loading="lazy"
                  />
                ) : (
                  <div className="search-dropdown-no-thumb">—</div>
                )}
                <div className="search-dropdown-info">
                  <h4>{book.title}</h4>
                  <p>
                    {formatAuthors(book.author_name)}
                    {book.first_publish_year && ` · ${book.first_publish_year}`}
                  </p>
                </div>
              </div>
            ))}

          {!loading && suggestions.length > 0 && (
            <div className="search-dropdown-footer" onClick={handleViewAll}>
              Voir tous les résultats →
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
