import { STATUS_LABELS } from './constants.js';
import { esc, safeColor, safeUrl } from './escape.js';
import { buildSections, gamesFor, routeHref } from './routes.js';

// Pure functions that return HTML strings. They never touch the DOM, so they
// can be tested in plain Node.

const PLAY_ICON =
  '<svg class="btn-play__icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">' +
  '<path d="M4 2.6v10.8a.6.6 0 0 0 .92.5l8.4-5.4a.6.6 0 0 0 0-1L4.92 2.1A.6.6 0 0 0 4 2.6Z" fill="currentColor"/></svg>';

const BRAND_MARK =
  '<svg class="brand__mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">' +
  '<rect width="32" height="32" rx="9" fill="#E0B04F"/>' +
  '<path d="M12 9.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L13.2 8.5a.8.8 0 0 0-1.2.7Z" fill="#14100A"/></svg>';

/** A stable hue (0-359) derived from text, used for generated placeholder art. */
function hueFrom(text) {
  let hash = 0;
  for (const ch of String(text)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash % 360;
}

export function renderCard(game, category) {
  const comingSoon = game.status === 'coming-soon';
  const url = comingSoon ? null : safeUrl(game.url);
  const newTab = game.newTab !== false;
  const statusLabel = STATUS_LABELS[game.status];
  const initial = String(game.title || '?').trim().charAt(0).toUpperCase();

  const badge = statusLabel
    ? `<span class="badge${comingSoon ? ' badge--soon' : ''}">${esc(statusLabel)}</span>`
    : '';

  const image = game.thumbnail
    ? `<img class="card__img" src="${esc(game.thumbnail)}" alt="" width="800" height="500" loading="lazy" decoding="async">`
    : '';

  const action = url
    ? `<a class="btn-play" href="${esc(url)}"${newTab ? ' target="_blank" rel="noopener"' : ''}>` +
      `${PLAY_ICON}<span>Play<span class="sr-only"> ${esc(game.title)}${newTab ? ' (opens in a new tab)' : ''}</span></span></a>`
    : `<span class="btn-play btn-play--disabled" aria-disabled="true">Coming soon</span>`;

  return (
    `<li class="grid__item">` +
    `<article class="card${comingSoon ? ' card--soon' : ''}" data-game="${esc(game.id)}" style="--accent:${safeColor(category.accent)}">` +
    `<div class="card__media" style="--hue:${hueFrom(game.title)}">` +
    `<span class="card__fallback" aria-hidden="true">${esc(initial)}</span>${image}${badge}</div>` +
    `<div class="card__body">` +
    `<h3 class="card__title">${esc(game.title)}</h3>` +
    `<p class="card__desc">${esc(game.description)}</p>` +
    `<div class="card__footer">${action}</div>` +
    `</div></article></li>`
  );
}

function renderEmpty() {
  return (
    `<div class="empty">` +
    `<p class="empty__title">No games here yet</p>` +
    `<p class="empty__text">New games are added regularly. Check back soon, or look at everything that is available now.</p>` +
    `<a class="empty__link" href="${routeHref(null)}">Browse all games</a>` +
    `</div>`
  );
}

export function renderSection({ category, games }) {
  const count = games.length;
  const headingId = `category-${esc(category.id)}`;
  const body = count
    ? `<ul class="grid">${games.map((game) => renderCard(game, category)).join('')}</ul>`
    : renderEmpty();

  return (
    `<section class="section" aria-labelledby="${headingId}" style="--accent:${safeColor(category.accent)}">` +
    `<div class="section__head">` +
    `<div><h2 class="section__title" id="${headingId}">${esc(category.name)}</h2>` +
    `<p class="section__desc">${esc(category.description)}</p></div>` +
    `<p class="section__count">${count} ${count === 1 ? 'game' : 'games'}</p>` +
    `</div>${body}</section>`
  );
}

/** The main content for a route: one section per visible category. */
export function renderView(route, categories, games) {
  const sections = buildSections(route, categories, games);
  if (sections.length === 0) {
    return `<section class="section">${renderEmpty()}</section>`;
  }
  return sections.map(renderSection).join('');
}

/** A short sentence describing what is on screen, announced to screen readers on navigation. */
export function describeRoute(route, categories, games) {
  if (route.type === 'category') {
    const category = categories.find((c) => c.id === route.id);
    const count = gamesFor(games, route.id).length;
    return `${category.name}: ${count} ${count === 1 ? 'game' : 'games'}`;
  }
  return `All games: ${games.length} ${games.length === 1 ? 'game' : 'games'}`;
}

export function renderNav(categories, games, route) {
  const items = [
    { id: null, name: 'All games', count: games.length, accent: '#ECE8F2' },
    ...categories.map((c) => ({
      id: c.id,
      name: c.name,
      count: gamesFor(games, c.id).length,
      accent: c.accent,
    })),
  ];
  const currentId = route.type === 'category' ? route.id : null;

  return items
    .map(
      (item) =>
        `<a class="nav__link" href="${routeHref(item.id)}" data-route="${esc(item.id ?? '')}" style="--accent:${safeColor(item.accent)}"` +
        `${item.id === currentId ? ' aria-current="page"' : ''}>` +
        `${esc(item.name)}<span class="nav__count">${item.count}</span></a>`,
    )
    .join('');
}

export function renderHeader(site) {
  return (
    `<div class="site-header__inner">` +
    `<a class="brand" href="${routeHref(null)}">${BRAND_MARK}<span>${esc(site.name)}</span></a>` +
    `<nav class="nav" id="nav" aria-label="Game categories"></nav>` +
    `</div>`
  );
}

export function renderHero(site) {
  return (
    `<div class="hero__inner">` +
    `<h1 class="hero__title">${esc(site.headline)}</h1>` +
    `<p class="hero__lede">${esc(site.lede)}</p>` +
    `</div>`
  );
}

export function renderFooter(site, year = new Date().getFullYear()) {
  return (
    `<div class="site-footer__inner">` +
    `<p>${esc(site.footer)}</p>` +
    `<p>&copy; ${esc(year)} ${esc(site.name)}</p>` +
    `</div>`
  );
}
