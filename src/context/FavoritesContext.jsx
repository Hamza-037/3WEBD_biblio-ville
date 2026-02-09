import { createContext, useContext } from 'react';
import useFavorites from '../hooks/useFavorites';

const FavoritesContext = createContext(null);

/**
 * Provider qui rend les favoris accessibles partout dans l'app.
 * On l'enveloppe autour du <App /> dans main.jsx.
 */
export function FavoritesProvider({ children }) {
  const favoritesData = useFavorites();

  return (
    <FavoritesContext.Provider value={favoritesData}>
      {children}
    </FavoritesContext.Provider>
  );
}

/**
 * Hook raccourci pour accéder aux favoris depuis n'importe quel composant.
 */
export function useFavoritesContext() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavoritesContext doit être utilisé dans un FavoritesProvider');
  }
  return context;
}
