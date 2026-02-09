import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { FavoritesProvider } from '../context/FavoritesContext';
import BookCard from '../components/BookCard/BookCard';
import BookList from '../components/BookList/BookList';
import Loader from '../components/Loader/Loader';
import ErrorMessage from '../components/ErrorMessage/ErrorMessage';
import Pagination from '../components/Pagination/Pagination';

// Helper pour wrapper les composants qui utilisent react-router et le contexte favoris
const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      <FavoritesProvider>{component}</FavoritesProvider>
    </BrowserRouter>
  );
};

// ===== Tests du composant Loader =====

describe('Loader', () => {
  it('affiche le texte de chargement par défaut', () => {
    render(<Loader />);
    expect(screen.getByText('Chargement...')).toBeInTheDocument();
  });

  it('affiche un texte personnalisé', () => {
    render(<Loader text="Recherche en cours..." />);
    expect(screen.getByText('Recherche en cours...')).toBeInTheDocument();
  });

  it('a le rôle status pour l\'accessibilité', () => {
    render(<Loader />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});

// ===== Tests du composant ErrorMessage =====

describe('ErrorMessage', () => {
  it('affiche le message d\'erreur', () => {
    render(<ErrorMessage message="Une erreur est survenue" />);
    expect(screen.getByText('Une erreur est survenue')).toBeInTheDocument();
  });

  it('ne rend rien si le message est vide', () => {
    const { container } = render(<ErrorMessage message="" />);
    expect(container.firstChild).toBeNull();
  });

  it('ne rend rien si le message est null', () => {
    const { container } = render(<ErrorMessage message={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('a le rôle alert pour l\'accessibilité', () => {
    render(<ErrorMessage message="Erreur" />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});

// ===== Tests du composant BookCard =====

describe('BookCard', () => {
  const mockBook = {
    key: '/works/OL45883W',
    title: 'Le Petit Prince',
    author_name: ['Antoine de Saint-Exupéry'],
    first_publish_year: 1943,
    cover_i: 12345,
    edition_count: 150,
  };

  it('affiche le titre du livre', () => {
    renderWithRouter(<BookCard book={mockBook} />);
    expect(screen.getByText('Le Petit Prince')).toBeInTheDocument();
  });

  it('affiche le nom de l\'auteur', () => {
    renderWithRouter(<BookCard book={mockBook} />);
    expect(screen.getByText('Antoine de Saint-Exupéry')).toBeInTheDocument();
  });

  it('affiche l\'année de publication', () => {
    renderWithRouter(<BookCard book={mockBook} />);
    expect(screen.getByText('1943')).toBeInTheDocument();
  });

  it('génère un lien vers la page de détail', () => {
    renderWithRouter(<BookCard book={mockBook} />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/book/OL45883W');
  });

  it('ne rend rien si le book est null', () => {
    const { container } = renderWithRouter(<BookCard book={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('gère un livre sans couverture', () => {
    const bookSansCouverture = { ...mockBook, cover_i: null };
    renderWithRouter(<BookCard book={bookSansCouverture} />);
    expect(screen.getByText('Pas de couverture')).toBeInTheDocument();
  });
});

// ===== Tests du composant BookList =====

describe('BookList', () => {
  const mockBooks = [
    { key: '/works/OL1W', title: 'Livre 1', author_name: ['Auteur 1'] },
    { key: '/works/OL2W', title: 'Livre 2', author_name: ['Auteur 2'] },
  ];

  it('affiche les livres dans une grille', () => {
    renderWithRouter(<BookList books={mockBooks} />);
    expect(screen.getByText('Livre 1')).toBeInTheDocument();
    expect(screen.getByText('Livre 2')).toBeInTheDocument();
  });

  it('affiche un message quand la liste est vide', () => {
    renderWithRouter(<BookList books={[]} emptyMessage="Pas de livres trouvés" />);
    expect(screen.getByText('Pas de livres trouvés')).toBeInTheDocument();
  });

  it('affiche un message quand books est null', () => {
    renderWithRouter(<BookList books={null} />);
    expect(screen.getByText('Aucun livre à afficher.')).toBeInTheDocument();
  });
});

// ===== Tests du composant Pagination =====

describe('Pagination', () => {
  it('affiche les boutons de navigation', () => {
    render(
      <Pagination currentPage={2} totalPages={5} onPageChange={() => {}} />
    );
    expect(screen.getByText('← Précédent')).toBeInTheDocument();
    expect(screen.getByText('Suivant →')).toBeInTheDocument();
  });

  it('désactive le bouton précédent sur la première page', () => {
    render(
      <Pagination currentPage={1} totalPages={5} onPageChange={() => {}} />
    );
    expect(screen.getByText('← Précédent')).toBeDisabled();
  });

  it('désactive le bouton suivant sur la dernière page', () => {
    render(
      <Pagination currentPage={5} totalPages={5} onPageChange={() => {}} />
    );
    expect(screen.getByText('Suivant →')).toBeDisabled();
  });

  it('ne s\'affiche pas si totalPages <= 1', () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} onPageChange={() => {}} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('appelle onPageChange au clic', () => {
    const handlePageChange = vi.fn();
    render(
      <Pagination currentPage={2} totalPages={5} onPageChange={handlePageChange} />
    );
    screen.getByText('Suivant →').click();
    expect(handlePageChange).toHaveBeenCalledWith(3);
  });
});
