import BookCard from '../BookCard/BookCard';

/**
 * Affiche une grille de livres.
 * Composant simple qui mappe un tableau de livres en BookCards.
 * Gère aussi le cas où la liste est vide.
 */
function BookList({ books, emptyMessage = 'Aucun livre à afficher.' }) {
  if (!books || books.length === 0) {
    return (
      <div className="no-results">
        <div className="no-results-icon">—</div>
        <h2>Aucun résultat</h2>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.key} book={book} />
      ))}
    </div>
  );
}

export default BookList;
