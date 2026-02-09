import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useFavorites } from '../../contexts/FavoritesContext';
import SearchBar from '../SearchBar/SearchBar';

/**
 * Header du site, visible sur toutes les pages.
 * Contient le logo, la navigation et la barre de recherche rapide.
 * Sur mobile, la nav se cache derrière un bouton burger.
 */
function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { favoritesCount } = useFavorites();

  const toggleMenu = () => setMobileMenuOpen((prev) => !prev);

  // On ferme le menu mobile quand on clique sur un lien
  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-logo" onClick={closeMenu}>
          <span className="header-logo-text">Bibliothèque Municipale</span>
        </Link>

        {/* Bouton burger pour mobile */}
        <button
          className="burger-btn"
          onClick={toggleMenu}
          aria-label="Menu de navigation"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>

        <nav className={`header-nav ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>
            Accueil
          </NavLink>
          <NavLink to="/advanced-search" onClick={closeMenu}>
            Recherche avancée
          </NavLink>
          <NavLink to="/favorites" onClick={closeMenu}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px', marginRight: '4px' }}>
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            Favoris
            {favoritesCount > 0 && <span className="favorites-badge">{favoritesCount}</span>}
          </NavLink>
        </nav>

        <div className="header-search">
          <SearchBar onNavigate={closeMenu} />
        </div>
      </div>
    </header>
  );
}

export default Header;
