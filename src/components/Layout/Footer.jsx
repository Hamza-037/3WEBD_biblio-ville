import { Link } from 'react-router-dom';

/**
 * Footer simple avec les crédits et quelques liens utiles.
 */
function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-text">
          © {currentYear} Bibliothèque Municipale — Projet académique
        </p>
        <div className="footer-links">
          <Link to="/">Accueil</Link>
          <Link to="/advanced-search">Recherche avancée</Link>
          <Link to="/favorites">Favoris</Link>
          <a
            href="https://openlibrary.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Library
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
