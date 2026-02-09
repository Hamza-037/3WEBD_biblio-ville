/**
 * Service pour récupérer les données Wikipedia.
 * On utilise exclusivement l'API MediaWiki (action API) car elle gère
 * correctement les requêtes cross-origin avec le paramètre origin=*.
 * L'API REST (/api/rest_v1) pose des problèmes de CORS depuis le navigateur.
 */

const WIKI_API_URL = 'https://fr.wikipedia.org/w/api.php';

/**
 * Recherche un article Wikipedia correspondant à un livre.
 * On essaie plusieurs stratégies de recherche pour maximiser les chances
 * de trouver un résultat pertinent.
 *
 * Retourne un objet avec le résumé, l'image et le lien, ou null si rien trouvé.
 */
export async function getWikipediaInfo(bookTitle, authorName = '') {
  if (!bookTitle || bookTitle.trim().length === 0) {
    return null;
  }

  try {
    let pageTitle = null;

    // On tente plusieurs requêtes : titre + auteur, puis titre seul
    const queries = [
      `${bookTitle} roman`,
      `${bookTitle} livre`,
      bookTitle,
    ];

    // Si on a le nom de l'auteur, on le rajoute en priorité
    if (authorName) {
      queries.unshift(`${bookTitle} ${authorName}`);
    }

    for (const query of queries) {
      const results = await searchWikipedia(query);
      if (results && results.length > 0) {
        pageTitle = results[0].title;
        break;
      }
    }

    if (!pageTitle) return null;

    // Récupération du résumé + image via l'API MediaWiki
    const summary = await getPageExtract(pageTitle);
    return summary;
  } catch (error) {
    console.warn('Impossible de récupérer les infos Wikipedia:', error.message);
    return null;
  }
}

/**
 * Recherche d'articles sur Wikipedia via l'API MediaWiki.
 * Le paramètre origin=* est nécessaire pour les requêtes cross-origin.
 */
async function searchWikipedia(query) {
  const params = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: query,
    srlimit: '3',
    format: 'json',
    origin: '*',
  });

  const response = await fetch(`${WIKI_API_URL}?${params.toString()}`);

  if (!response.ok) return [];

  const data = await response.json();
  return data.query?.search || [];
}

/**
 * Récupère le résumé et l'image d'une page Wikipedia.
 * On utilise prop=extracts|pageimages|info pour tout avoir en une requête.
 * Plus fiable que l'API REST pour les appels depuis le navigateur.
 */
async function getPageExtract(title) {
  if (!title) return null;

  const params = new URLSearchParams({
    action: 'query',
    titles: title,
    prop: 'extracts|pageimages|info|description',
    exintro: '1',
    explaintext: '1',
    exsentences: '5',
    piprop: 'thumbnail',
    pithumbsize: '300',
    inprop: 'url',
    format: 'json',
    origin: '*',
  });

  const response = await fetch(`${WIKI_API_URL}?${params.toString()}`);

  if (!response.ok) return null;

  const data = await response.json();
  const pages = data.query?.pages;

  if (!pages) return null;

  // L'API retourne les pages indexées par leur ID
  const pageId = Object.keys(pages)[0];

  // Page inexistante => ID = "-1"
  if (pageId === '-1' || !pages[pageId]) return null;

  const page = pages[pageId];

  if (!page.extract || page.extract.trim().length === 0) return null;

  return {
    title: page.title,
    description: page.extract,
    shortDescription: page.description || '',
    imageUrl: page.thumbnail?.source || null,
    pageUrl: page.fullurl || `https://fr.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
  };
}
