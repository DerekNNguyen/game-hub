import { STATUS_LABELS } from './constants.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function isHttpUrl(value) {
  try {
    const url = new URL(String(value));
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Check categories and games for mistakes. Returns a list of readable error
 * messages (empty when everything is fine).
 *
 * `thumbnailExists(path)` lets the caller confirm local thumbnail files exist.
 */
export function validateCatalog({ categories, games, thumbnailExists = () => true }) {
  const errors = [];
  const categoryIds = new Set();

  categories.forEach((category, i) => {
    const label = `Category #${i + 1} (${category.id || category.name || 'unnamed'})`;
    if (!category.id || !SLUG.test(category.id)) errors.push(`${label}: "id" must be a lowercase slug such as "my-category".`);
    if (categoryIds.has(category.id)) errors.push(`${label}: duplicate category id "${category.id}".`);
    categoryIds.add(category.id);
    if (!category.name) errors.push(`${label}: "name" is required.`);
    if (!category.description) errors.push(`${label}: "description" is required.`);
    if (!HEX.test(String(category.accent))) errors.push(`${label}: "accent" must be a hex color such as "#E0B04F".`);
  });

  const gameIds = new Set();

  games.forEach((game, i) => {
    const label = `Game #${i + 1} (${game.id || game.title || 'unnamed'})`;
    if (!game.id || !SLUG.test(game.id)) errors.push(`${label}: "id" must be a lowercase slug such as "my-game".`);
    if (gameIds.has(game.id)) errors.push(`${label}: duplicate game id "${game.id}".`);
    gameIds.add(game.id);
    if (!game.title) errors.push(`${label}: "title" is required.`);
    if (!game.description) errors.push(`${label}: "description" is required.`);
    if (!categoryIds.has(game.category)) {
      errors.push(`${label}: category "${game.category}" does not exist. Add it to categories.js or fix the spelling.`);
    }
    if (game.status !== undefined && !(game.status in STATUS_LABELS)) {
      errors.push(`${label}: status "${game.status}" is not one of ${Object.keys(STATUS_LABELS).join(', ')}.`);
    }
    if (game.status !== 'coming-soon' && !isHttpUrl(game.url)) {
      errors.push(`${label}: "url" must be a full http(s) address, for example "https://my-game.onrender.com/".`);
    }
    if (game.thumbnail !== undefined) {
      if (typeof game.thumbnail !== 'string' || !game.thumbnail) {
        errors.push(`${label}: "thumbnail" must be a path or address.`);
      } else if (game.thumbnail.startsWith('/') && !thumbnailExists(game.thumbnail)) {
        errors.push(`${label}: thumbnail file "public${game.thumbnail}" was not found.`);
      }
    }
  });

  return errors;
}
