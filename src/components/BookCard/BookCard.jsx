import { Link } from 'react-router-dom';
import { getCoverUrl } from '../../services/openLibraryApi';
import { formatAuthors, extractWorkId } from '../../utils/formatters';
import FavoriteButton from '../FavoriteButton/FavoriteButton';

/**
 * Carte d'un livre affichée dans les grilles de résultats.
 * Composant réutilisable pour la page d'accueil, les résultats de recherche, etc.
 */
function BookCard({ book }) {
  if (!book || !book.key) return null;

  const workId = extractWorkId(book.key);
  const coverUrl = book.cover_i ? getCoverUrl(book.cover_i, 'M') : null;
  const authors = formatAuthors(book.author_name);

  return (
    <article className="book-card">
      <div className="book-card-favorite">
        <FavoriteButton book={book} variant="icon" />
      </div>
      <Link to={`/book/${workId}`} className="book-card-link">
        <div className="book-card-cover">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={`Couverture de ${book.title}`}
              loading="lazy"
              onError={(e) => {
                // Si l'image ne charge pas, on la masque
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="book-card-no-cover">
              <span>?</span>
              <small>Pas de couverture</small>
            </div>
          )}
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
