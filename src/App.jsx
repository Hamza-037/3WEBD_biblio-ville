import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Loader from './components/Loader/Loader';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';

// Lazy loading des pages pour optimiser le bundle initial
const Home = lazy(() => import('./pages/Home'));
const SearchResults = lazy(() => import('./pages/SearchResults'));
const AdvancedSearch = lazy(() => import('./pages/AdvancedSearch'));
const BookDetail = lazy(() => import('./pages/BookDetail'));
const Favorites = lazy(() => import('./pages/Favorites'));
const NotFound = lazy(() => import('./pages/NotFound'));

/**
 * Point d'entrée de l'application.
 * On définit ici les routes principales du site.
 * Le Layout englobe toutes les pages pour garder le header/footer.
 * Suspense gère le chargement asynchrone des pages.
 * ErrorBoundary capture les erreurs React pour éviter les écrans blancs.
 */
function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<Loader text="Chargement de la page..." />}>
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
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
