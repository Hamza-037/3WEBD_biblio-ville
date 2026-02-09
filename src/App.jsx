import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Layout from './components/Layout/Layout';
import Loader from './components/Loader/Loader';

// Lazy loading des pages pour améliorer les performances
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
 */
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={
          <Suspense fallback={<Loader text="Chargement de la page..." />}>
            <Home />
          </Suspense>
        } />
        <Route path="/search" element={
          <Suspense fallback={<Loader text="Chargement des résultats..." />}>
            <SearchResults />
          </Suspense>
        } />
        <Route path="/advanced-search" element={
          <Suspense fallback={<Loader text="Chargement..." />}>
            <AdvancedSearch />
          </Suspense>
        } />
        <Route path="/favorites" element={
          <Suspense fallback={<Loader text="Chargement des favoris..." />}>
            <Favorites />
          </Suspense>
        } />
        <Route path="/book/:workId" element={
          <Suspense fallback={<Loader text="Chargement du livre..." />}>
            <BookDetail />
          </Suspense>
        } />
        {/* Route 404 pour les URLs invalides */}
        <Route path="*" element={
          <Suspense fallback={<Loader />}>
            <NotFound />
          </Suspense>
        } />
      </Route>
    </Routes>
  );
}

export default App;
