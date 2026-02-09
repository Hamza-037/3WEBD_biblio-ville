import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

/**
 * Layout principal qui enveloppe toutes les pages.
 * Le header et le footer restent fixes, seul le contenu central change.
 * Outlet est le composant de react-router qui affiche la page active.
 * Le skip link permet aux utilisateurs clavier de sauter directement au contenu.
 */
function Layout() {
  return (
    <div className="app-container">
      {/* Skip link pour l'accessibilité (navigation clavier) */}
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>
      <Header />
      <main id="main-content" className="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
