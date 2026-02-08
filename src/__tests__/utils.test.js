import { describe, it, expect } from 'vitest';
import { truncateText, formatAuthors, formatDate, extractWorkId, formatNumber, formatSubjects } from '../utils/formatters';
import { sanitizeInput, isValidYear, validateSearchFilters, isValidWorkId } from '../utils/validators';

// ===== Tests des fonctions de formatage =====

describe('truncateText', () => {
  it('retourne le texte inchangé si plus court que la limite', () => {
    expect(truncateText('Hello', 10)).toBe('Hello');
  });

  it('tronque le texte au dernier espace avant la limite', () => {
    const result = truncateText('Ceci est un texte assez long pour être tronqué', 20);
    expect(result).toContain('...');
    expect(result.length).toBeLessThanOrEqual(25); // marge pour "..."
  });

  it('gère les valeurs null/undefined sans crasher', () => {
    expect(truncateText(null)).toBe('');
    expect(truncateText(undefined)).toBe('');
    expect(truncateText('')).toBe('');
  });
});

describe('formatAuthors', () => {
  it('formate une liste d\'auteurs en chaîne séparée par des virgules', () => {
    expect(formatAuthors(['Hugo', 'Balzac'])).toBe('Hugo, Balzac');
  });

  it('retourne "Auteur inconnu" si la liste est vide ou null', () => {
    expect(formatAuthors([])).toBe('Auteur inconnu');
    expect(formatAuthors(null)).toBe('Auteur inconnu');
    expect(formatAuthors(undefined)).toBe('Auteur inconnu');
  });

  it('retourne un seul auteur sans virgule', () => {
    expect(formatAuthors(['Tolkien'])).toBe('Tolkien');
  });
});

describe('formatDate', () => {
  it('formate une date ISO en format lisible français', () => {
    const result = formatDate('2024-03-15T14:30:00Z');
    // On vérifie juste que ça contient l'année (le format exact dépend du locale)
    expect(result).toContain('2024');
  });

  it('gère les valeurs invalides', () => {
    expect(formatDate(null)).toBe('Date inconnue');
    expect(formatDate('')).toBe('Date inconnue');
  });
});

describe('extractWorkId', () => {
  it('extrait l\'ID depuis un key Open Library', () => {
    expect(extractWorkId('/works/OL45883W')).toBe('OL45883W');
  });

  it('retourne null si le key est vide', () => {
    expect(extractWorkId(null)).toBe(null);
    expect(extractWorkId('')).toBe(null);
  });
});

describe('formatNumber', () => {
  it('formate un nombre avec les séparateurs', () => {
    // Le format exact dépend du locale, on vérifie juste que ça fonctionne
    const result = formatNumber(1234);
    expect(result).toBeTruthy();
  });

  it('retourne "0" pour les valeurs null/undefined', () => {
    expect(formatNumber(null)).toBe('0');
    expect(formatNumber(undefined)).toBe('0');
  });
});

describe('formatSubjects', () => {
  it('retourne les N premiers sujets', () => {
    const subjects = ['Fiction', 'Drama', 'History', 'Science', 'Art', 'Music'];
    expect(formatSubjects(subjects, 3)).toEqual(['Fiction', 'Drama', 'History']);
  });

  it('retourne un tableau vide si pas de sujets', () => {
    expect(formatSubjects(null)).toEqual([]);
    expect(formatSubjects(undefined)).toEqual([]);
  });
});

// ===== Tests des fonctions de validation =====

describe('sanitizeInput', () => {
  it('supprime les balises HTML', () => {
    expect(sanitizeInput('<script>alert("xss")</script>')).toBe('alert("xss")');
  });

  it('trim les espaces en début et fin', () => {
    expect(sanitizeInput('  hello  ')).toBe('hello');
  });

  it('retourne une chaîne vide pour null/undefined', () => {
    expect(sanitizeInput(null)).toBe('');
    expect(sanitizeInput(undefined)).toBe('');
  });
});

describe('isValidYear', () => {
  it('accepte une année valide', () => {
    expect(isValidYear('2020')).toBe(true);
    expect(isValidYear('1500')).toBe(true);
  });

  it('rejette une année future', () => {
    expect(isValidYear('3000')).toBe(false);
  });

  it('rejette une année trop ancienne', () => {
    expect(isValidYear('500')).toBe(false);
  });

  it('accepte un champ vide (optionnel)', () => {
    expect(isValidYear('')).toBe(true);
    expect(isValidYear(null)).toBe(true);
  });
});

describe('validateSearchFilters', () => {
  it('retourne une erreur si aucun champ rempli', () => {
    const errors = validateSearchFilters({ title: '', author: '', subject: '' });
    expect(errors.general).toBeTruthy();
  });

  it('ne retourne pas d\'erreur si au moins un champ est rempli', () => {
    const errors = validateSearchFilters({ title: 'Harry Potter', author: '' });
    expect(errors.general).toBeUndefined();
  });

  it('détecte une période invalide (début > fin)', () => {
    const errors = validateSearchFilters({
      title: 'test',
      yearStart: '2020',
      yearEnd: '2010',
    });
    expect(errors.yearEnd).toBeTruthy();
  });

  it('accepte une période valide', () => {
    const errors = validateSearchFilters({
      title: 'test',
      yearStart: '2000',
      yearEnd: '2020',
    });
    expect(errors.yearStart).toBeUndefined();
    expect(errors.yearEnd).toBeUndefined();
  });
});

describe('isValidWorkId', () => {
  it('accepte un ID au bon format', () => {
    expect(isValidWorkId('OL45883W')).toBe(true);
    expect(isValidWorkId('OL123456M')).toBe(true);
  });

  it('rejette un ID malformé', () => {
    expect(isValidWorkId('random-string')).toBe(false);
    expect(isValidWorkId('')).toBe(false);
    expect(isValidWorkId(null)).toBe(false);
  });
});
