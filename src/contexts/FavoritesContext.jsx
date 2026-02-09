import { createContext, useContext, useState, useEffect } from 'react';

/**
 * Contexte pour gérer les favoris de l'utilisateur.
 * Les favoris sont stockés dans localStorage pour persister entre les sessions.
 */
const FavoritesContext = createContext();

const STORAGE_KEY = 'biblio-ville-favorites';

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);

  // Chargement des favoris depuis localStorage au montage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setFavorites(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des favoris:', error);
    }
  }, []);

  // Sauvegarde des favoris dans localStorage à chaque changement
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des favoris:', error);
    }
  }, [favorites]);

  /**
   * Ajoute un livre aux favoris.
   * @param {Object} book - Le livre à ajouter (doit contenir au minimum key, title, author_name)
   */
  const addFavorite = (book) => {
    if (!book || !book.key) return;

    const favoriteBook = {
      key: book.key,
      title: book.title,
      author_name: book.author_name,
      first_publish_year: book.first_publish_year,
      cover_i: book.cover_i,
      subject: book.subject,
      addedAt: new Date().toISOString(),
    };

    setFavorites((prev) => {
      // Éviter les doublons
      if (prev.some((fav) => fav.key === book.key)) {
        return prev;
      }
      return [favoriteBook, ...prev];
    });
  };

  /**
   * Retire un livre des favoris.
   * @param {string} bookKey - La clé du livre à retirer
   */
  const removeFavorite = (bookKey) => {
    setFavorites((prev) => prev.filter((fav) => fav.key !== bookKey));
  };

  /**
   * Vérifie si un livre est dans les favoris.
   * @param {string} bookKey - La clé du livre à vérifier
   * @returns {boolean}
   */
  const isFavorite = (bookKey) => {
    return favorites.some((fav) => fav.key === bookKey);
  };

  /**
   * Toggle un livre dans les favoris (ajoute s'il n'y est pas, retire sinon).
   * @param {Object} book - Le livre à toggle
   */
  const toggleFavorite = (book) => {
    if (!book || !book.key) return;

    if (isFavorite(book.key)) {
      removeFavorite(book.key);
    } else {
      addFavorite(book);
    }
  };

  /**
   * Efface tous les favoris.
   */
  const clearFavorites = () => {
    if (confirm('Êtes-vous sûr de vouloir supprimer tous vos favoris ?')) {
      setFavorites([]);
    }
  };

  const value = {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    clearFavorites,
    favoritesCount: favorites.length,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

/**
 * Hook personnalisé pour utiliser le contexte des favoris.
 * @throws {Error} Si utilisé en dehors du FavoritesProvider
 */
export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites doit être utilisé dans un FavoritesProvider');
  }
  return context;
}
