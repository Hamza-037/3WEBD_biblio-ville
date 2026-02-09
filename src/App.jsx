import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import AdvancedSearch from './pages/AdvancedSearch';
import BookDetail from './pages/BookDetail';
import Favorites from './pages/Favorites';
import NotFound from './pages/NotFound';

/**
 * Point d'entrée de l'application.
 * On définit ici les routes principales du site.
 * Le Layout englobe toutes les pages pour garder le header/footer.
 */
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/advanced-search" element={<AdvancedSearch />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/book/:workId" element={<BookDetail />} />
        {/* Route 404 pour les URLs invalides */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
