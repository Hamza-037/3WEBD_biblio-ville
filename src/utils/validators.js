/**
 * Fonctions de validation pour sécuriser les entrées utilisateur.
 * On nettoie et vérifie les données avant de les envoyer à l'API.
 */

/**
 * Nettoie une chaîne de caractères : supprime les espaces en trop
 * et les caractères potentiellement dangereux.
 */
export function sanitizeInput(input) {
  if (!input || typeof input !== 'string') return '';
  // On retire les balises HTML et les caractères spéciaux dangereux
  return input.replace(/<[^>]*>/g, '').trim();
}

/**
 * Vérifie qu'une année est valide (entre 1000 et l'année en cours).
 * On autorise les vieux bouquins mais pas les dates futures.
 */
export function isValidYear(year) {
  if (!year) return true; // Champ optionnel
  const num = parseInt(year, 10);
  const currentYear = new Date().getFullYear();
  return !isNaN(num) && num >= 1000 && num <= currentYear;
}

/**
 * Valide les filtres de la recherche avancée.
 * Retourne un objet avec les erreurs par champ.
 */
export function validateSearchFilters(filters) {
  const errors = {};

  if (filters.yearStart && !isValidYear(filters.yearStart)) {
    errors.yearStart = 'Année de début invalide.';
  }
  if (filters.yearEnd && !isValidYear(filters.yearEnd)) {
    errors.yearEnd = 'Année de fin invalide.';
  }
  if (filters.yearStart && filters.yearEnd) {
    const start = parseInt(filters.yearStart, 10);
    const end = parseInt(filters.yearEnd, 10);
    if (!isNaN(start) && !isNaN(end) && start > end) {
      errors.yearEnd = "L'année de fin doit être postérieure à l'année de début.";
    }
  }

  // Vérification qu'au moins un champ est rempli
  const hasAnyValue = Object.entries(filters).some(
    ([key, val]) => val && String(val).trim().length > 0
  );

  if (!hasAnyValue) {
    errors.general = 'Veuillez remplir au moins un critère de recherche.';
  }

  return errors;
}

/**
 * Vérifie qu'un identifiant Open Library est au bon format.
 * Les IDs ressemblent à "OL12345W" pour les works.
 */
export function isValidWorkId(id) {
  if (!id || typeof id !== 'string') return false;
  return /^OL\d+[A-Z]$/.test(id);
}
