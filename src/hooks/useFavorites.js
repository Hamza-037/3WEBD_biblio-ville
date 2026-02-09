import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'biblio-favoris';

/**
 * Hook pour gérer les favoris de l'utilisateur.
 * Les favoris sont stockés dans le localStorage du navigateur
 * pour persister entre les sessions.
 */
function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Synchronise avec le localStorage à chaque changement
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // localStorage plein ou désactivé, on continue sans persister
    }
  }, [favorites]);

  // Ajoute un livre aux favoris
  const addFavorite = useCallback((book) => {
    if (!book || !book.key) return;

    setFavorites((prev) => {
      // On vérifie qu'il n'est pas déjà dans les favoris
      if (prev.some((fav) => fav.key === book.key)) return prev;

      const newFav = {
        key: book.key,
        title: book.title || 'Sans titre',
        author_name: book.author_name || [],
        cover_i: book.cover_i || null,
        first_publish_year: book.first_publish_year || null,
        edition_count: book.edition_count || null,
        addedAt: Date.now(),
      };

      return [...prev, newFav];
    });
  }, []);

  // Retire un livre des favoris
  const removeFavorite = useCallback((bookKey) => {
    setFavorites((prev) => prev.filter((fav) => fav.key !== bookKey));
  }, []);

  // Vérifie si un livre est en favori
  const isFavorite = useCallback(
    (bookKey) => favorites.some((fav) => fav.key === bookKey),
    [favorites]
  );

  // Bascule favori / non-favori
  const toggleFavorite = useCallback((book) => {
    if (!book || !book.key) return;
    if (isFavorite(book.key)) {
      removeFavorite(book.key);
    } else {
      addFavorite(book);
    }
  }, [isFavorite, removeFavorite, addFavorite]);

  // Vide tous les favoris
  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    clearFavorites,
    count: favorites.length,
  };
}

export default useFavorites;
