import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

/**
 * Layout principal qui enveloppe toutes les pages.
 * Le header et le footer restent fixes, seul le contenu central change.
 * Outlet est le composant de react-router qui affiche la page active.
 */
function Layout() {
  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
