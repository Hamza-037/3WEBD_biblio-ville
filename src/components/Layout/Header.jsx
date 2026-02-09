import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useFavoritesContext } from '../../context/FavoritesContext';
import SearchBar from '../SearchBar/SearchBar';

/**
 * Header du site, visible sur toutes les pages.
 * Contient le logo, la navigation et la barre de recherche rapide.
 * Sur mobile, la nav se cache derrière un bouton burger.
 */
function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { count } = useFavoritesContext();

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
            Favoris{count > 0 && <span className="fav-badge">{count}</span>}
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
