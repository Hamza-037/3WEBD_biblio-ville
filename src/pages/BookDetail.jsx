import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getBookDetails, getBookEditions, getCoverUrl, getCoverByOlid } from '../services/openLibraryApi';
import WikiInfo from '../components/WikiInfo/WikiInfo';
import FavoriteButton from '../components/FavoriteButton/FavoriteButton';
import Loader from '../components/Loader/Loader';
import ErrorMessage from '../components/ErrorMessage/ErrorMessage';
import { formatSubjects } from '../utils/formatters';
import { isValidWorkId } from '../utils/validators';

/**
 * Page de détail d'un livre.
 * Affiche toutes les informations disponibles : couverture, auteurs,
 * description, métadonnées, sujets, et infos Wikipedia.
 * 
 * Protégée contre les ID invalides et les erreurs API.
 */
function BookDetail() {
  const { workId } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [editions, setEditions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Vérification basique de l'ID avant d'appeler l'API
    if (!workId) {
      setError("Identifiant du livre manquant dans l'URL.");
      setLoading(false);
      return;
    }

    if (!isValidWorkId(workId)) {
      setError("L'identifiant du livre n'est pas au bon format.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchBookData() {
      setLoading(true);
      setError(null);

      try {
        // On charge les détails du livre et ses éditions en parallèle
        const [bookData, editionsData] = await Promise.all([
          getBookDetails(workId),
          getBookEditions(workId, 5),
        ]);

        if (!cancelled) {
          setBook(bookData);
          setEditions(editionsData);
        }
      } catch (err) {
        if (!cancelled) {
          if (err.message.includes('404') || err.message.includes('Not Found')) {
            setError("Ce livre n'existe pas dans la base de données Open Library.");
          } else {
            setError("Impossible de charger les détails du livre. Veuillez réessayer.");
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchBookData();
    return () => { cancelled = true; };
  }, [workId]);

  /**
   * Récupère l'URL de la couverture du livre.
   * On essaie d'abord via l'ID de couverture du work,
   * puis via les couvertures des éditions.
   */
  const getCover = () => {
    // Couverture depuis le work directement
    if (book?.covers && book.covers.length > 0) {
      return getCoverUrl(book.covers[0], 'L');
    }
    // Sinon on tente via la première édition qui a une couverture
    const editionWithCover = editions.find((ed) => ed.covers && ed.covers.length > 0);
    if (editionWithCover) {
      return getCoverUrl(editionWithCover.covers[0], 'L');
    }
    // En dernier recours, on utilise l'OLID de la première édition
    if (editions.length > 0 && editions[0].key) {
      const olid = editions[0].key.split('/').pop();
      return getCoverByOlid(olid, 'L');
    }
    return null;
  };

  /**
   * Extrait le texte de description depuis les données du livre.
   * L'API peut retourner soit une string soit un objet {value: "..."}.
   */
  const getDescription = () => {
    if (!book?.description) return null;
    if (typeof book.description === 'string') return book.description;
    if (book.description.value) return book.description.value;
    return null;
  };

  /**
   * Récupère les noms d'auteurs depuis les données du livre.
   * L'API stocke les auteurs sous forme de références {author: {key: "/authors/..."}}
   */
  const getAuthorNames = () => {
    if (!book?.authors || book.authors.length === 0) return [];
    return book.authors.map((a) => {
      // Certains livres ont directement le nom dans l'objet auteur
      if (a.author?.key) return a.author.key.split('/').pop();
      if (typeof a.author === 'string') return a.author.split('/').pop();
      return 'Inconnu';
    });
  };

  /**
   * Récupère des métadonnées supplémentaires depuis les éditions.
   * (nombre de pages, ISBN, éditeur, etc.)
   */
  const getEditionMeta = () => {
    if (editions.length === 0) return {};
    const firstEdition = editions[0];
    return {
      pages: firstEdition.number_of_pages || null,
      isbn: firstEdition.isbn_13?.[0] || firstEdition.isbn_10?.[0] || null,
      publisher: firstEdition.publishers?.[0] || null,
      publishDate: firstEdition.publish_date || null,
    };
  };

  // --- Rendu ---

  if (loading) {
    return <Loader text="Chargement du livre..." />;
  }

  if (error) {
    return (
      <div className="book-detail-page">
        <Link to="/" className="book-detail-back">← Retour à l'accueil</Link>
        <ErrorMessage message={error} />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="book-detail-page">
        <Link to="/" className="book-detail-back">← Retour à l'accueil</Link>
        <ErrorMessage message="Aucune donnée trouvée pour ce livre." />
      </div>
    );
  }

  const coverUrl = getCover();
  const description = getDescription();
  const authorIds = getAuthorNames();
  const subjects = formatSubjects(book.subjects, 8);
  const editionMeta = getEditionMeta();

  // Titre pour la recherche Wikipedia (on prend le premier auteur si dispo)
  const firstAuthor = authorIds.length > 0 ? authorIds[0] : '';

  return (
    <div className="book-detail-page">
      {/* Bouton retour */}
      <button onClick={() => navigate(-1)} className="book-detail-back">
        ← Retour
      </button>

      {/* Section principale : couverture + infos */}
      <div className="book-detail-main">
        <div className="book-detail-cover-wrapper">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={`Couverture de ${book.title}`}
              className="book-detail-cover"
              onError={(e) => {
                // Fallback si l'image ne charge pas
                e.target.style.display = 'none';
                e.target.nextSibling && (e.target.nextSibling.style.display = 'flex');
              }}
            />
          ) : null}
          {/* Placeholder affiché si pas de couverture */}
          <div
            className="book-detail-no-cover"
            style={{ display: coverUrl ? 'none' : 'flex' }}
          >
            <span>?</span>
            <small>Pas de couverture disponible</small>
          </div>
        </div>

        <div className="book-detail-info">
          <div className="book-detail-header">
            <h1 className="book-detail-title">{book.title}</h1>
            <FavoriteButton book={{ key: `/works/${workId}`, title: book.title, author_name: authorIds, first_publish_year: book.first_publish_date }} variant="button" />
          </div>

          {/* Auteurs */}
          {authorIds.length > 0 && (
            <p className="book-detail-authors">
              par{' '}
              {authorIds.map((id, i) => (
                <span key={id}>
                  <a
                    href={`https://openlibrary.org/authors/${id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {id}
                  </a>
                  {i < authorIds.length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
          )}

          {/* Métadonnées en grille */}
          <div className="book-detail-meta-grid">
            {book.first_publish_date && (
              <>
                <span className="book-detail-meta-label">Première publication</span>
                <span className="book-detail-meta-value">{book.first_publish_date}</span>
              </>
            )}
            {editionMeta.publishDate && (
              <>
                <span className="book-detail-meta-label">Date d'édition</span>
                <span className="book-detail-meta-value">{editionMeta.publishDate}</span>
              </>
            )}
            {editionMeta.publisher && (
              <>
                <span className="book-detail-meta-label">Éditeur</span>
                <span className="book-detail-meta-value">{editionMeta.publisher}</span>
              </>
            )}
            {editionMeta.pages && (
              <>
                <span className="book-detail-meta-label">Pages</span>
                <span className="book-detail-meta-value">{editionMeta.pages}</span>
              </>
            )}
            {editionMeta.isbn && (
              <>
                <span className="book-detail-meta-label">ISBN</span>
                <span className="book-detail-meta-value">{editionMeta.isbn}</span>
              </>
            )}
            {book.edition_count && (
              <>
                <span className="book-detail-meta-label">Éditions</span>
                <span className="book-detail-meta-value">{book.edition_count}</span>
              </>
            )}
          </div>

          {/* Description */}
          {description && (
            <div className="book-detail-description">
              <p>{description}</p>
            </div>
          )}

          {/* Tags / Sujets */}
          {subjects.length > 0 && (
            <div className="book-detail-subjects">
              {subjects.map((subject) => (
                <span key={subject} className="book-detail-subject-tag">
                  {subject}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section Wikipedia */}
      <WikiInfo bookTitle={book.title} authorName={firstAuthor} />

      {/* Lien vers Open Library pour plus d'infos */}
      <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
        <a
          href={`https://openlibrary.org/works/${workId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
        >
          Voir sur Open Library →
        </a>
      </div>
    </div>
  );
}

export default BookDetail;
