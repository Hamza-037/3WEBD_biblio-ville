/**
 * Fonctions utilitaires pour le formatage des données.
 * Centralisées ici pour être réutilisées dans tout le projet.
 */

/**
 * Tronque un texte à une longueur maximale et ajoute "..." si nécessaire.
 * Coupe au dernier espace pour ne pas couper un mot en deux.
 */
export function truncateText(text, maxLength = 150) {
  if (!text || text.length <= maxLength) return text || '';

  const truncated = text.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');

  return (lastSpace > 0 ? truncated.substring(0, lastSpace) : truncated) + '...';
}

/**
 * Formate une liste d'auteurs en une chaîne lisible.
 * Ex: ["Tolkien", "Lewis"] => "Tolkien, Lewis"
 */
export function formatAuthors(authors) {
  if (!authors || !Array.isArray(authors) || authors.length === 0) {
    return 'Auteur inconnu';
  }
  return authors.join(', ');
}

/**
 * Formate une date de changement récent pour l'affichage.
 * L'API retourne des timestamps ISO, on les rend lisibles.
 */
export function formatDate(dateString) {
  if (!dateString) return 'Date inconnue';

  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Date invalide';
  }
}

/**
 * Extrait l'identifiant d'un ouvrage depuis son key Open Library.
 * Ex: "/works/OL45883W" => "OL45883W"
 */
export function extractWorkId(key) {
  if (!key) return null;
  const parts = key.split('/');
  return parts[parts.length - 1];
}

/**
 * Formate un nombre pour l'affichage (séparateurs de milliers).
 */
export function formatNumber(num) {
  if (!num && num !== 0) return '0';
  return num.toLocaleString('fr-FR');
}

/**
 * Génère les catégories/sujets à partir des données Open Library.
 * On prend les 5 premiers pour ne pas surcharger l'affichage.
 */
export function formatSubjects(subjects, limit = 5) {
  if (!subjects || !Array.isArray(subjects)) return [];
  return subjects.slice(0, limit);
}
