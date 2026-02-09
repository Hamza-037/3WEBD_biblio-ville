import { Link } from 'react-router-dom';
import { getCoverUrl } from '../../services/openLibraryApi';
import { formatAuthors, extractWorkId } from '../../utils/formatters';
import { useFavoritesContext } from '../../context/FavoritesContext';

/**
 * Carte d'un livre affichée dans les grilles de résultats.
 * Composant réutilisable pour la page d'accueil, les résultats de recherche, etc.
 */
function BookCard({ book }) {
  if (!book || !book.key) return null;

  const { isFavorite, toggleFavorite } = useFavoritesContext();
  const workId = extractWorkId(book.key);
  const coverUrl = book.cover_i ? getCoverUrl(book.cover_i, 'M') : null;
  const authors = formatAuthors(book.author_name);
  const liked = isFavorite(book.key);

  const handleFavClick = (e) => {
    e.preventDefault(); // Empêche la navigation du Link parent
    e.stopPropagation();
    toggleFavorite(book);
  };

  return (
    <article className="book-card">
      <Link to={`/book/${workId}`} className="book-card-link">
        <div className="book-card-cover">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={`Couverture de ${book.title}`}
              loading="lazy"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="book-card-no-cover">
              <span>📚</span>
              <small>Pas de couverture</small>
            </div>
          )}
          <button
            className={`fav-btn fav-btn-card ${liked ? 'active' : ''}`}
            onClick={handleFavClick}
            aria-label={liked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            title={liked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          >
            {liked ? '★' : '☆'}
          </button>
        </div>

        <div className="book-card-body">
          <h3 className="book-card-title">{book.title}</h3>
          <p className="book-card-author">{authors}</p>

          <div className="book-card-meta">
            {book.first_publish_year && (
              <span className="book-card-tag">{book.first_publish_year}</span>
            )}
            {book.edition_count && (
              <span className="book-card-tag">
                {book.edition_count} éd.
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}

export default BookCard;
