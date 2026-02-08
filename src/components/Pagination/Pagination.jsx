/**
 * Composant de pagination pour les résultats de recherche.
 * Affiche les boutons précédent/suivant et le numéro de page.
 */
function Pagination({ currentPage, totalPages, onPageChange }) {
  // Pas de pagination si une seule page ou moins
  if (!totalPages || totalPages <= 1) return null;

  // On limite l'affichage à un nombre raisonnable de pages
  const maxDisplayed = 5;
  const pages = [];

  let startPage = Math.max(1, currentPage - Math.floor(maxDisplayed / 2));
  let endPage = Math.min(totalPages, startPage + maxDisplayed - 1);

  // Ajustement si on est proche de la fin
  if (endPage - startPage < maxDisplayed - 1) {
    startPage = Math.max(1, endPage - maxDisplayed + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <nav className="pagination" aria-label="Pagination des résultats">
      <button
        className="pagination-btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Page précédente"
      >
        ← Précédent
      </button>

      {startPage > 1 && (
        <>
          <button
            className="pagination-btn"
            onClick={() => onPageChange(1)}
          >
            1
          </button>
          {startPage > 2 && <span className="pagination-info">...</span>}
        </>
      )}

      {pages.map((page) => (
        <button
          key={page}
          className={`pagination-btn ${page === currentPage ? 'active' : ''}`}
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </button>
      ))}

      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && <span className="pagination-info">...</span>}
          <button
            className="pagination-btn"
            onClick={() => onPageChange(totalPages)}
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        className="pagination-btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Page suivante"
      >
        Suivant →
      </button>
    </nav>
  );
}

export default Pagination;
