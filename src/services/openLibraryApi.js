/**
 * Service centralisé pour les appels à l'API Open Library.
 * On regroupe ici toutes les requêtes pour éviter de dupliquer
 * la logique HTTP dans les composants.
 */

const BASE_URL = 'https://openlibrary.org';
const COVERS_URL = 'https://covers.openlibrary.org';

// Timeout pour éviter que l'UI reste bloquée si l'API ne répond pas
const FETCH_TIMEOUT = 10000;

// ============================================
// SYSTÈME DE CACHE EN MÉMOIRE
// ============================================

const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Récupère une valeur du cache si elle existe et n'est pas expirée
 */
function getCached(key) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  // Supprime l'entrée expirée
  if (cached) {
    cache.delete(key);
  }
  return null;
}

/**
 * Stocke une valeur dans le cache avec un timestamp
 */
function setCache(key, data) {
  // Limite la taille du cache (max 100 entrées)
  if (cache.size >= 100) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  cache.set(key, { data, timestamp: Date.now() });
}

/**
 * Vide le cache (utile pour les tests ou le refresh forcé)
 */
export function clearCache() {
  cache.clear();
}

// ============================================
// FETCH UTILS
// ============================================

/**
 * Wrapper fetch avec timeout et gestion d'erreur
 * On utilise AbortController pour annuler la requête après un délai
 */
async function fetchWithTimeout(url, timeout = FETCH_TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      throw new Error('La requête a pris trop de temps. Veuillez réessayer.');
    }
    throw error;
  }
}

/**
 * Fetch avec cache intégré
 */
async function fetchWithCache(url, timeout = FETCH_TIMEOUT) {
  // Vérifie le cache d'abord
  const cached = getCached(url);
  if (cached) {
    return cached;
  }

  // Sinon, fait la requête
  const data = await fetchWithTimeout(url, timeout);

  // Stocke en cache
  setCache(url, data);

  return data;
}

/**
 * Recherche rapide de livres par titre.
 * Retourne une liste paginée avec les infos essentielles.
 */
export async function searchBooks(query, page = 1, limit = 20) {
  if (!query || query.trim().length === 0) {
    return { docs: [], numFound: 0 };
  }

  const encodedQuery = encodeURIComponent(query.trim());
  const offset = (page - 1) * limit;
  const url = `${BASE_URL}/search.json?title=${encodedQuery}&limit=${limit}&offset=${offset}&fields=key,title,author_name,first_publish_year,cover_i,edition_count,subject,publisher`;

  const data = await fetchWithCache(url);
  return {
    docs: data.docs || [],
    numFound: data.numFound || 0,
    page: page,
    totalPages: Math.ceil((data.numFound || 0) / limit),
  };
}

/**
 * Recherche avancée avec plusieurs critères.
 * On construit dynamiquement l'URL selon les filtres remplis par l'utilisateur.
 */
export async function advancedSearch(filters, page = 1, limit = 20) {
  const params = new URLSearchParams();
  const offset = (page - 1) * limit;

  // On ajoute chaque filtre non-vide aux paramètres
  if (filters.title && filters.title.trim()) {
    params.append('title', filters.title.trim());
  }
  if (filters.author && filters.author.trim()) {
    params.append('author', filters.author.trim());
  }
  if (filters.subject && filters.subject.trim()) {
    params.append('subject', filters.subject.trim());
  }

  // Gestion du filtre par période (année de début / fin)
  if (filters.yearStart && filters.yearEnd) {
    params.append('first_publish_year', `[${filters.yearStart} TO ${filters.yearEnd}]`);
  } else if (filters.yearStart) {
    params.append('first_publish_year', `[${filters.yearStart} TO *]`);
  } else if (filters.yearEnd) {
    params.append('first_publish_year', `[* TO ${filters.yearEnd}]`);
  }

  if (filters.publisher && filters.publisher.trim()) {
    params.append('publisher', filters.publisher.trim());
  }
  if (filters.language && filters.language.trim()) {
    params.append('language', filters.language.trim());
  }

  // Au moins un critère est requis
  if (params.toString().length === 0) {
    return { docs: [], numFound: 0, page: 1, totalPages: 0 };
  }

  params.append('limit', limit);
  params.append('offset', offset);
  params.append('fields', 'key,title,author_name,first_publish_year,cover_i,edition_count,subject,publisher,language');

  const url = `${BASE_URL}/search.json?${params.toString()}`;
  const data = await fetchWithTimeout(url);

  return {
    docs: data.docs || [],
    numFound: data.numFound || 0,
    page: page,
    totalPages: Math.ceil((data.numFound || 0) / limit),
  };
}

/**
 * Récupère les détails complets d'un ouvrage via son identifiant (works key).
 * Ex: /works/OL45883W
 */
export async function getBookDetails(workId) {
  if (!workId) {
    throw new Error('Identifiant du livre manquant.');
  }

  // Nettoyage de l'ID : on s'assure qu'il commence bien par /works/
  const cleanId = workId.startsWith('/works/') ? workId : `/works/${workId}`;
  const url = `${BASE_URL}${cleanId}.json`;

  const data = await fetchWithCache(url);
  return data;
}

/**
 * Récupère les infos de l'auteur via son identifiant.
 * Ex: /authors/OL34184A
 */
export async function getAuthorDetails(authorKey) {
  if (!authorKey) return null;

  const cleanKey = authorKey.startsWith('/authors/') ? authorKey : `/authors/${authorKey}`;
  const url = `${BASE_URL}${cleanKey}.json`;

  try {
    return await fetchWithCache(url);
  } catch {
    // On ne bloque pas si l'auteur n'est pas trouvé
    return null;
  }
}

/**
 * Récupère les changements récents de la bibliothèque.
 * Utilisé sur la page d'accueil pour montrer l'activité récente.
 */
export async function getRecentChanges(limit = 20) {
  const url = `${BASE_URL}/recentchanges.json?limit=${limit}`;
  const data = await fetchWithTimeout(url);

  // L'API retourne un tableau directement
  return Array.isArray(data) ? data : [];
}

/**
 * Récupère les livres tendance du moment.
 * Utile pour la page d'accueil.
 * Note: Cette API peut être lente, on utilise le cache pour améliorer l'UX.
 */
export async function getTrendingBooks(type = 'daily', limit = 12) {
  const url = `${BASE_URL}/trending/${type}.json?limit=${limit}`;

  try {
    const data = await fetchWithCache(url);
    return data.works || [];
  } catch {
    return [];
  }
}

/**
 * Construit l'URL de la couverture d'un livre.
 * Gère différents identifiants (cover_i, isbn, olid).
 */
export function getCoverUrl(coverId, size = 'M') {
  if (!coverId) return null;
  return `${COVERS_URL}/b/id/${coverId}-${size}.jpg`;
}

/**
 * Construit l'URL de couverture via un identifiant OLID
 */
export function getCoverByOlid(olid, size = 'M') {
  if (!olid) return null;
  return `${COVERS_URL}/b/olid/${olid}-${size}.jpg`;
}

/**
 * Récupère les éditions d'un ouvrage pour obtenir plus d'infos
 * (ISBN, éditeurs, nombre de pages, etc.)
 */
export async function getBookEditions(workId, limit = 5) {
  if (!workId) return [];

  const cleanId = workId.startsWith('/works/') ? workId : `/works/${workId}`;
  const url = `${BASE_URL}${cleanId}/editions.json?limit=${limit}`;

  try {
    const data = await fetchWithTimeout(url);
    return data.entries || [];
  } catch {
    return [];
  }
}
