import { useFavoritesContext } from '../context/FavoritesContext';
import BookList from '../components/BookList/BookList';

/**
 * Page qui affiche tous les livres ajoutés en favoris par l'utilisateur.
 * Les données viennent du localStorage via le contexte FavoritesContext.
 */
function Favorites() {
  const { favorites, clearFavorites, count } = useFavoritesContext();

  return (
    <div className="favorites-page">
      <div className="favorites-header">
        <div>
          <h1>Mes favoris</h1>
          <p className="favorites-count">
            {count === 0
              ? 'Aucun livre en favori pour le moment.'
              : `${count} livre${count > 1 ? 's' : ''} enregistré${count > 1 ? 's' : ''}`}
          </p>
        </div>

        {count > 0 && (
          <button className="btn btn-secondary" onClick={clearFavorites}>
            Tout supprimer
          </button>
        )}
      </div>

      {count > 0 && (
        <BookList
          books={favorites}
          emptyMessage="Aucun favori pour le moment."
        />
      )}

      {count === 0 && (
        <div className="favorites-empty">
          <p>
            Utilisez le bouton ☆ sur les livres pour les ajouter à vos favoris.
          </p>
        </div>
      )}
    </div>
  );
}

export default Favorites;
