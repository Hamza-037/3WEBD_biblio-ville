import { useState } from 'react';
import { useFavorites } from '../../contexts/FavoritesContext';
import './FavoriteButton.css';

/**
 * Bouton pour ajouter/retirer un livre des favoris.
 * Affiche un cœur plein si le livre est en favori, vide sinon.
 * Animation au clic pour feedback visuel.
 * 
 * @param {Object} book - Le livre concerné
 * @param {string} variant - 'icon' pour petit bouton ou 'button' pour bouton complet
 */
function FavoriteButton({ book, variant = 'icon' }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [isAnimating, setIsAnimating] = useState(false);

  const favorite = isFavorite(book?.key);

  const handleClick = (e) => {
    e.preventDefault(); // Empêche la navigation si dans un Link
    e.stopPropagation();

    if (!book) return;

    toggleFavorite(book);
    
    // Animation
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 600);
  };

  if (!book) return null;

  if (variant === 'button') {
    return (
      <button
        onClick={handleClick}
        className={`favorite-button ${favorite ? 'is-favorite' : ''} ${isAnimating ? 'is-animating' : ''}`}
        aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        title={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      >
        <svg
          className="favorite-icon"
          viewBox="0 0 24 24"
          fill={favorite ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        <span className="favorite-text">
          {favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        </span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={`favorite-button-icon ${favorite ? 'is-favorite' : ''} ${isAnimating ? 'is-animating' : ''}`}
      aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      title={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
    >
      <svg
        className="favorite-icon"
        viewBox="0 0 24 24"
        fill={favorite ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}

export default FavoriteButton;
