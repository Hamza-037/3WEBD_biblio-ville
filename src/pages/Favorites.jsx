import { Link } from 'react-router-dom';
import { useFavorites } from '../../contexts/FavoritesContext';
import BookList from '../../components/BookList/BookList';
import './Favorites.css';

/**
 * Page des favoris de l'utilisateur.
 * Affiche tous les livres sauvegardés dans les favoris.
 * Permet de supprimer individuellement ou de tout effacer.
 */
function Favorites() {
  const { favorites, clearFavorites, favoritesCount } = useFavorites();

  return (
    <div className="favorites-page">
      <div className="favorites-header">
        <div>
          <h1>Mes Favoris</h1>
          <p className="favorites-count">
            {favoritesCount === 0 && 'Aucun livre en favoris'}
            {favoritesCount === 1 && '1 livre dans vos favoris'}
            {favoritesCount > 1 && `${favoritesCount} livres dans vos favoris`}
          </p>
        </div>

        {favoritesCount > 0 && (
          <button
            onClick={clearFavorites}
            className="clear-favorites-btn"
            aria-label="Effacer tous les favoris"
          >
            <svg
              className="clear-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
            Tout effacer
          </button>
        )}
      </div>

      {favoritesCount === 0 ? (
        <div className="empty-favorites">
          <svg
            className="empty-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <h2>Aucun favori pour le moment</h2>
          <p>
            Commencez à ajouter des livres à vos favoris en cliquant sur le cœur
            lors de vos recherches.
          </p>
          <Link to="/" className="browse-link">
            Découvrir des livres
          </Link>
        </div>
      ) : (
        <BookList
          books={favorites}
          emptyMessage="Aucun livre en favoris"
        />
      )}
    </div>
  );
}

export default Favorites;
