import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import useBookSearch from '../hooks/useBookSearch';
import useDebounce from '../hooks/useDebounce';
import useWikipedia from '../hooks/useWikipedia';

// Mock des services API
vi.mock('../services/openLibraryApi', () => ({
    searchBooks: vi.fn(),
    advancedSearch: vi.fn(),
}));

vi.mock('../services/wikipediaApi', () => ({
    getWikipediaInfo: vi.fn(),
}));

import { searchBooks, advancedSearch } from '../services/openLibraryApi';
import { getWikipediaInfo } from '../services/wikipediaApi';

// ===== Tests du hook useDebounce =====

describe('useDebounce', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('retourne la valeur initiale immédiatement', () => {
        const { result } = renderHook(() => useDebounce('test', 500));
        expect(result.current).toBe('test');
    });

    it('retourne la valeur après le délai', async () => {
        const { result, rerender } = renderHook(
            ({ value, delay }) => useDebounce(value, delay),
            { initialProps: { value: 'initial', delay: 500 } }
        );

        expect(result.current).toBe('initial');

        rerender({ value: 'updated', delay: 500 });
        expect(result.current).toBe('initial');

        act(() => {
            vi.advanceTimersByTime(500);
        });

        expect(result.current).toBe('updated');
    });

    it('annule le timer précédent lors de changements rapides', () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 300),
            { initialProps: { value: 'a' } }
        );

        rerender({ value: 'ab' });
        act(() => vi.advanceTimersByTime(100));

        rerender({ value: 'abc' });
        act(() => vi.advanceTimersByTime(100));

        rerender({ value: 'abcd' });
        act(() => vi.advanceTimersByTime(300));

        expect(result.current).toBe('abcd');
    });
});

// ===== Tests du hook useBookSearch =====

describe('useBookSearch', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('initialise avec des résultats vides', () => {
        const { result } = renderHook(() => useBookSearch());

        expect(result.current.results).toEqual({
            docs: [],
            numFound: 0,
            page: 1,
            totalPages: 0,
        });
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe(null);
    });

    it('search() ignore les requêtes trop courtes', async () => {
        const { result } = renderHook(() => useBookSearch());

        await act(async () => {
            await result.current.search('a');
        });

        expect(searchBooks).not.toHaveBeenCalled();
        expect(result.current.results.docs).toEqual([]);
    });

    it('search() appelle l\'API et retourne les résultats', async () => {
        const mockData = {
            docs: [{ key: '/works/OL1W', title: 'Test Book' }],
            numFound: 1,
            page: 1,
            totalPages: 1,
        };
        searchBooks.mockResolvedValueOnce(mockData);

        const { result } = renderHook(() => useBookSearch());

        await act(async () => {
            await result.current.search('harry potter');
        });

        expect(searchBooks).toHaveBeenCalledWith('harry potter', 1);
        expect(result.current.results).toEqual(mockData);
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe(null);
    });

    it('search() gère les erreurs API', async () => {
        searchBooks.mockRejectedValueOnce(new Error('Network error'));

        const { result } = renderHook(() => useBookSearch());

        await act(async () => {
            await result.current.search('test query');
        });

        expect(result.current.error).toBe('Network error');
        expect(result.current.results.docs).toEqual([]);
    });

    it('searchAdvanced() requiert au moins un filtre', async () => {
        const { result } = renderHook(() => useBookSearch());

        await act(async () => {
            await result.current.searchAdvanced({ title: '', author: '' });
        });

        expect(advancedSearch).not.toHaveBeenCalled();
        expect(result.current.error).toBe('Veuillez remplir au moins un critère de recherche.');
    });

    it('searchAdvanced() appelle l\'API avec les filtres', async () => {
        const mockData = {
            docs: [{ key: '/works/OL2W', title: 'Advanced Result' }],
            numFound: 1,
            page: 1,
            totalPages: 1,
        };
        advancedSearch.mockResolvedValueOnce(mockData);

        const { result } = renderHook(() => useBookSearch());
        const filters = { title: 'Les Misérables', author: 'Victor Hugo' };

        await act(async () => {
            await result.current.searchAdvanced(filters, 1);
        });

        expect(advancedSearch).toHaveBeenCalledWith(filters, 1);
        expect(result.current.results).toEqual(mockData);
    });

    it('clearResults() réinitialise l\'état', async () => {
        const mockData = {
            docs: [{ key: '/works/OL1W', title: 'Test' }],
            numFound: 1,
            page: 1,
            totalPages: 1,
        };
        searchBooks.mockResolvedValueOnce(mockData);

        const { result } = renderHook(() => useBookSearch());

        await act(async () => {
            await result.current.search('test');
        });

        expect(result.current.results.docs.length).toBe(1);

        act(() => {
            result.current.clearResults();
        });

        expect(result.current.results).toEqual({
            docs: [],
            numFound: 0,
            page: 1,
            totalPages: 0,
        });
        expect(result.current.error).toBe(null);
    });
});

// ===== Tests du hook useWikipedia =====

describe('useWikipedia', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('ne fait pas de requête si le titre est vide', () => {
        renderHook(() => useWikipedia('', ''));

        expect(getWikipediaInfo).not.toHaveBeenCalled();
    });

    it('retourne les données Wikipedia', async () => {
        const mockWikiData = {
            title: 'The Great Gatsby',
            description: 'A novel by F. Scott Fitzgerald',
            imageUrl: 'https://example.com/image.jpg',
            pageUrl: 'https://en.wikipedia.org/wiki/The_Great_Gatsby',
        };
        getWikipediaInfo.mockResolvedValueOnce(mockWikiData);

        const { result } = renderHook(() => useWikipedia('The Great Gatsby', 'Fitzgerald'));

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(getWikipediaInfo).toHaveBeenCalledWith('The Great Gatsby', 'Fitzgerald');
        expect(result.current.wikiData).toEqual(mockWikiData);
        expect(result.current.error).toBe(null);
    });

    it('gère le cas où aucun résultat n\'est trouvé', async () => {
        getWikipediaInfo.mockResolvedValueOnce(null);

        const { result } = renderHook(() => useWikipedia('Unknown Book Title', ''));

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.wikiData).toBe(null);
        expect(result.current.error).toBe(null);
    });

    it('gère les erreurs gracieusement', async () => {
        getWikipediaInfo.mockRejectedValueOnce(new Error('API Error'));

        const { result } = renderHook(() => useWikipedia('Test Book', ''));

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.wikiData).toBe(null);
        expect(result.current.error).toBe('Impossible de charger les informations Wikipedia.');
    });

    it('met à jour quand le titre change', async () => {
        const mockData1 = { title: 'Book 1', description: 'Desc 1' };
        const mockData2 = { title: 'Book 2', description: 'Desc 2' };

        getWikipediaInfo
            .mockResolvedValueOnce(mockData1)
            .mockResolvedValueOnce(mockData2);

        const { result, rerender } = renderHook(
            ({ title }) => useWikipedia(title, ''),
            { initialProps: { title: 'Book 1' } }
        );

        await waitFor(() => {
            expect(result.current.wikiData).toEqual(mockData1);
        });

        rerender({ title: 'Book 2' });

        await waitFor(() => {
            expect(result.current.wikiData).toEqual(mockData2);
        });
    });
});
