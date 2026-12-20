/**
 * Routing and filtering. The hub uses hash addresses so it works on any static
 * host without server rewrites:
 *   #/               every category that has games
 *   #/<category-id>  a single category
 * Unknown addresses fall back to the full view.
 */

export function resolveRoute(hash, categories) {
  const id = String(hash ?? '')
    .replace(/^#\/?/, '')
    .split(/[?&]/)[0]
    .trim()
    .toLowerCase();
  if (!id) return { type: 'all' };
  const category = categories.find((c) => c.id === id);
  return category ? { type: 'category', id: category.id } : { type: 'all' };
}

export function routeHref(categoryId) {
  return categoryId ? `#/${categoryId}` : '#/';
}

export function gamesFor(games, categoryId) {
  return games.filter((game) => game.category === categoryId);
}

/** The sections to display for a route: [{ category, games }]. */
export function buildSections(route, categories, games) {
  const visible =
    route.type === 'category'
      ? categories.filter((c) => c.id === route.id)
      : categories.filter((c) => gamesFor(games, c.id).length > 0);
  return visible.map((category) => ({ category, games: gamesFor(games, category.id) }));
}
