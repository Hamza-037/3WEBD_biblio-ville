import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRecentChanges, getTrendingBooks } from '../services/openLibraryApi';
import BookList from '../components/BookList/BookList';
import Loader from '../components/Loader/Loader';
import ErrorMessage from '../components/ErrorMessage/ErrorMessage';
import { formatDate } from '../utils/formatters';

/**
 * Page d'accueil de la bibliothèque.
 * Affiche un hero, les livres tendance du moment et les changements récents.
 * Les deux sections se chargent de manière indépendante pour ne pas bloquer l'affichage.
 */
function Home() {
  // État pour les livres tendance
  const [trendingBooks, setTrendingBooks] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState(null);

  // État pour les changements récents
  const [recentChanges, setRecentChanges] = useState([]);
  const [changesLoading, setChangesLoading] = useState(true);
  const [changesError, setChangesError] = useState(null);

  // Chargement des livres tendance au montage du composant
  useEffect(() => {
    let cancelled = false;

    async function fetchTrending() {
      try {
        const books = await getTrendingBooks('daily', 12);
        if (!cancelled) {
          setTrendingBooks(books);
        }
      } catch (err) {
        if (!cancelled) {
          setTrendingError('Impossible de charger les livres tendance.');
        }
      } finally {
        if (!cancelled) setTrendingLoading(false);
      }
    }

    fetchTrending();
    return () => { cancelled = true; };
  }, []);

  // Chargement des changements récents au montage
  useEffect(() => {
    let cancelled = false;

    async function fetchChanges() {
      try {
        const changes = await getRecentChanges(15);
        if (!cancelled) {
          setRecentChanges(changes);
        }
      } catch (err) {
        if (!cancelled) {
          setChangesError('Impossible de charger les changements récents.');
        }
      } finally {
        if (!cancelled) setChangesLoading(false);
      }
    }

    fetchChanges();
    return () => { cancelled = true; };
  }, []);

  /**
   * Détermine la classe CSS pour le badge de type de changement.
   * L'API retourne différents types (edit, add-book, update, etc.)
   */
  const getChangeKindClass = (kind) => {
    if (!kind) return 'default';
    const lower = kind.toLowerCase();
    if (lower.includes('edit')) return 'edit';
    if (lower.includes('add') || lower.includes('new') || lower.includes('create')) return 'new';
    if (lower.includes('update') || lower.includes('merge')) return 'update';
    return 'default';
  };

  /**
   * Extrait un titre lisible depuis les données d'un changement récent.
   * La structure varie selon le type de changement.
   */
  const getChangeTitle = (change) => {
    if (change.comment) return change.comment;
    if (change.changes && change.changes.length > 0) {
      const firstChange = change.changes[0];
      return firstChange.key || firstChange.title || 'Modification';
    }
    return change.kind || 'Mise à jour';
  };

  /**
   * Extrait un lien cliquable depuis un changement récent.
   * Retourne le workId si le changement concerne un livre, sinon null.
   */
  const getChangeLink = (change) => {
    if (change.changes && change.changes.length > 0) {
      const firstChange = change.changes[0];
      if (firstChange.key) {
        // Vérifie si c'est un /works/ ou /books/
        if (firstChange.key.includes('/works/')) {
          const workId = firstChange.key.split('/works/')[1]?.split('/')[0];
          if (workId) return `/book/${workId}`;
        }
      }
    }
    return null;
  };

  return (
    <div className="home-page">
      {/* Bannière d'accueil */}
      <section className="home-hero">
        <h1>Bibliothèque Municipale</h1>
        <p>
          Recherchez parmi des millions de livres référencés sur Open Library.
        </p>
      </section>

      {/* Section des livres tendance */}
      <section className="home-section">
        <div className="home-section-header">
          <h2>Tendances du moment</h2>
          <Link to="/advanced-search" className="home-section-link">
            Explorer plus →
          </Link>
        </div>

        {trendingLoading && <Loader text="Chargement des tendances..." />}
        {trendingError && <ErrorMessage message={trendingError} />}
        {!trendingLoading && !trendingError && (
          <BookList
            books={trendingBooks}
            emptyMessage="Aucun livre tendance disponible pour le moment."
          />
        )}
      </section>

      {/* Section des changements récents */}
      <section className="home-section">
        <div className="home-section-header">
          <h2>Changements récents</h2>
        </div>

        {changesLoading && <Loader text="Chargement des changements récents..." />}
        {changesError && <ErrorMessage message={changesError} />}

        {!changesLoading && !changesError && recentChanges.length === 0 && (
          <p style={{ color: 'var(--color-text-muted)' }}>
            Aucun changement récent disponible.
          </p>
        )}

        {!changesLoading && !changesError && recentChanges.length > 0 && (
          <div className="recent-changes-list">
            {recentChanges.map((change, index) => {
              const link = getChangeLink(change);
              const content = (
                <>
                  <span className={`recent-change-kind ${getChangeKindClass(change.kind)}`}>
                    {change.kind || 'update'}
                  </span>
                  <div className="recent-change-info">
                    <p className="recent-change-title">{getChangeTitle(change)}</p>
                    <p className="recent-change-date">
                      {formatDate(change.timestamp)}
                    </p>
                  </div>
                  {change.author && (
                    <span className="recent-change-author">
                      par {change.author.key || 'anonyme'}
                    </span>
                  )}
                </>
              );

              return link ? (
                <Link
                  key={change.id || index}
                  to={link}
                  className="recent-change-item recent-change-link"
                >
                  {content}
                </Link>
              ) : (
                <div key={change.id || index} className="recent-change-item">
                  {content}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
