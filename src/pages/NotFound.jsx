import { Link } from 'react-router-dom';

/**
 * Page 404 affichée quand l'URL ne correspond à aucune route.
 * Simple et utile pour ne pas laisser l'utilisateur sur une page blanche.
 */
function NotFound() {
  return (
    <div className="not-found-page">
      <h1>404</h1>
      <h2>Page introuvable</h2>
      <p>
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Link to="/" className="btn btn-primary">
        Retour à l'accueil
      </Link>
    </div>
  );
}

export default NotFound;
