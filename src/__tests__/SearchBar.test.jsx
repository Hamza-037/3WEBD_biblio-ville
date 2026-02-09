import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar/SearchBar';

// Mock du module react-router-dom pour capturer la navigation
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

// Mock du service API
vi.mock('../services/openLibraryApi', () => ({
    searchBooks: vi.fn(),
    getCoverUrl: vi.fn((id, size) => `https://covers.openlibrary.org/b/id/${id}-${size}.jpg`),
}));

import { searchBooks } from '../services/openLibraryApi';

// Helper pour wrapper avec Router
const renderWithRouter = (component) => {
    return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('SearchBar', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.useFakeTimers({ shouldAdvanceTime: true });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('affiche le champ de recherche avec placeholder', () => {
        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        expect(input).toBeInTheDocument();
    });

    it('a un label accessible', () => {
        renderWithRouter(<SearchBar />);

        const input = screen.getByLabelText('Rechercher un livre');
        expect(input).toBeInTheDocument();
    });

    it('affiche le bouton clear quand il y a du texte', async () => {
        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');

        // Initialement pas de bouton clear
        expect(screen.queryByLabelText('Effacer la recherche')).not.toBeInTheDocument();

        // Après saisie, le bouton apparaît
        await userEvent.type(input, 'test');

        expect(screen.getByLabelText('Effacer la recherche')).toBeInTheDocument();
    });

    it('efface le texte au clic sur clear', async () => {
        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'test');

        expect(input).toHaveValue('test');

        const clearBtn = screen.getByLabelText('Effacer la recherche');
        await userEvent.click(clearBtn);

        expect(input).toHaveValue('');
    });

    it('appelle la recherche API après le debounce', async () => {
        const mockResults = {
            docs: [
                { key: '/works/OL1W', title: 'Harry Potter', author_name: ['J.K. Rowling'], cover_i: 123 },
            ],
            numFound: 1,
        };
        searchBooks.mockResolvedValue(mockResults);

        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'harry');

        // Avancer le temps pour déclencher le debounce (350ms)
        await vi.advanceTimersByTimeAsync(400);

        // Attendre que l'API soit appelée
        await waitFor(() => {
            expect(searchBooks).toHaveBeenCalledWith('harry', 1, 6);
        });
    });

    it('affiche les suggestions après la recherche', async () => {
        const mockResults = {
            docs: [
                { key: '/works/OL1W', title: 'Harry Potter', author_name: ['J.K. Rowling'], cover_i: 123 },
                { key: '/works/OL2W', title: 'Harry Dresden', author_name: ['Jim Butcher'] },
            ],
            numFound: 2,
        };
        searchBooks.mockResolvedValue(mockResults);

        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'harry');
        await vi.advanceTimersByTimeAsync(400);

        await waitFor(() => {
            expect(screen.getByText('Harry Potter')).toBeInTheDocument();
            expect(screen.getByText('Harry Dresden')).toBeInTheDocument();
        });
    });

    it('affiche un message quand aucun résultat', async () => {
        searchBooks.mockResolvedValue({ docs: [], numFound: 0 });

        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'xyznonexistent');
        await vi.advanceTimersByTimeAsync(400);

        await waitFor(() => {
            expect(screen.getByText(/Aucun résultat pour/)).toBeInTheDocument();
        });
    });

    it('navigue vers /search à la soumission du formulaire', async () => {
        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'test query');

        fireEvent.submit(input.closest('form'));

        expect(mockNavigate).toHaveBeenCalledWith('/search?q=test%20query');
    });

    it('ne navigue pas si la query est trop courte', async () => {
        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'a');

        fireEvent.submit(input.closest('form'));

        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('navigue vers /book/:id au clic sur une suggestion', async () => {
        const mockResults = {
            docs: [
                { key: '/works/OL12345W', title: 'Test Book', author_name: ['Author'] },
            ],
            numFound: 1,
        };
        searchBooks.mockResolvedValue(mockResults);

        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'test');
        await vi.advanceTimersByTimeAsync(400);

        await waitFor(() => {
            expect(screen.getByText('Test Book')).toBeInTheDocument();
        });

        const suggestion = screen.getByText('Test Book');
        await userEvent.click(suggestion);

        expect(mockNavigate).toHaveBeenCalledWith('/book/OL12345W');
    });

    it('appelle onNavigate callback après navigation', async () => {
        const mockResults = {
            docs: [{ key: '/works/OL1W', title: 'Book', author_name: [] }],
            numFound: 1,
        };
        searchBooks.mockResolvedValue(mockResults);
        const onNavigate = vi.fn();

        renderWithRouter(<SearchBar onNavigate={onNavigate} />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'test');
        await vi.advanceTimersByTimeAsync(400);

        await waitFor(() => {
            expect(screen.getByText('Book')).toBeInTheDocument();
        });

        await userEvent.click(screen.getByText('Book'));

        expect(onNavigate).toHaveBeenCalled();
    });

    it('affiche "Voir tous les résultats" quand il y a des suggestions', async () => {
        const mockResults = {
            docs: [{ key: '/works/OL1W', title: 'Book', author_name: [] }],
            numFound: 1,
        };
        searchBooks.mockResolvedValue(mockResults);

        renderWithRouter(<SearchBar />);

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'test');
        await vi.advanceTimersByTimeAsync(400);

        await waitFor(() => {
            expect(screen.getByText('Voir tous les résultats →')).toBeInTheDocument();
        });
    });

    it('ferme le dropdown au clic en dehors', async () => {
        const mockResults = {
            docs: [{ key: '/works/OL1W', title: 'Book', author_name: [] }],
            numFound: 1,
        };
        searchBooks.mockResolvedValue(mockResults);

        renderWithRouter(
            <div>
                <SearchBar />
                <div data-testid="outside">Outside element</div>
            </div>
        );

        const input = screen.getByPlaceholderText('Rechercher un livre...');
        await userEvent.type(input, 'test');
        await vi.advanceTimersByTimeAsync(400);

        await waitFor(() => {
            expect(screen.getByText('Book')).toBeInTheDocument();
        });

        // Clic en dehors
        fireEvent.mouseDown(screen.getByTestId('outside'));

        await waitFor(() => {
            expect(screen.queryByText('Book')).not.toBeInTheDocument();
        });
    });
});
