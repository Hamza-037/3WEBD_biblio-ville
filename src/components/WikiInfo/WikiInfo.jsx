import useWikipedia from '../../hooks/useWikipedia';
import Loader from '../Loader/Loader';
import { truncateText } from '../../utils/formatters';

/**
 * Section Wikipedia affichée sur la page de détail d'un livre.
 * Recherche automatiquement des infos sur Wikipedia et les affiche.
 * Ne bloque jamais le reste de la page en cas d'erreur.
 */
function WikiInfo({ bookTitle, authorName }) {
  const { wikiData, loading, error } = useWikipedia(bookTitle, authorName);

  return (
    <section className="wiki-section">
      <div className="wiki-section-header">
        <h3>Informations Wikipedia</h3>
      </div>

      {loading && <Loader text="Recherche sur Wikipedia..." />}

      {error && <p className="wiki-not-found">{error}</p>}

      {!loading && !error && !wikiData && (
        <p className="wiki-not-found">
          Aucune information Wikipedia trouvée pour ce livre.
        </p>
      )}

      {!loading && wikiData && (
        <div className="wiki-content">
          {wikiData.imageUrl && (
            <img
              src={wikiData.imageUrl}
              alt={`Image Wikipedia pour ${wikiData.title}`}
              className="wiki-image"
              loading="lazy"
              onError={(e) => {
                // Cache l'image si elle ne charge pas
                e.target.style.display = 'none';
              }}
            />
          )}
          <div className="wiki-text">
            {wikiData.shortDescription && (
              <p><em>{wikiData.shortDescription}</em></p>
            )}
            <p>{truncateText(wikiData.description, 400)}</p>
            <a
              href={wikiData.pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wiki-link"
            >
              Lire sur Wikipedia →
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

export default WikiInfo;
