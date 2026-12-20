import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';

import { SITE } from './config/site.js';
import { CATEGORIES } from './data/categories.js';
import { GAMES } from './data/games.js';
import { validateCatalog } from './lib/validate.js';
import { resolveRoute } from './lib/routes.js';
import {
  describeRoute,
  renderFooter,
  renderHeader,
  renderHero,
  renderNav,
  renderView,
} from './lib/render.js';

if (import.meta.env?.DEV) {
  const problems = validateCatalog({ categories: CATEGORIES, games: GAMES });
  for (const problem of problems) console.warn(`[game catalog] ${problem}`);
}

const $ = (selector) => document.querySelector(selector);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Static shell: rendered once.
$('#header').innerHTML = renderHeader(SITE);
$('#hero').innerHTML = renderHero(SITE);
$('#footer').innerHTML = renderFooter(SITE);

const view = $('#view');
const nav = $('#nav');
const announcer = $('#announcer');

let firstRender = true;

function render() {
  const route = resolveRoute(window.location.hash, CATEGORIES);

  nav.innerHTML = renderNav(CATEGORIES, GAMES, route);
  view.innerHTML = renderView(route, CATEGORIES, GAMES);
  document.body.dataset.view = route.type;

  const description = describeRoute(route, CATEGORIES, GAMES);
  document.title = route.type === 'category' ? `${description.split(':')[0]} | ${SITE.name}` : SITE.title;

  if (!firstRender) {
    // Respond to the navigation: a short fade-in, a scroll to the top, and an
    // announcement for screen reader users.
    view.classList.remove('is-entering');
    void view.offsetWidth; // restart the animation
    view.classList.add('is-entering');
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    announcer.textContent = description;
  }
  firstRender = false;
}

window.addEventListener('hashchange', render);
render();

// Pointer-following glow on cards.
document.addEventListener('pointermove', (event) => {
  const card = event.target.closest?.('.card');
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  card.style.setProperty('--my', `${event.clientY - rect.top}px`);
});

// If a thumbnail fails to load, fall back to the generated placeholder art.
document.addEventListener(
  'error',
  (event) => {
    const img = event.target;
    if (img instanceof HTMLImageElement && img.classList.contains('card__img')) {
      img.closest('.card__media')?.classList.add('is-broken');
    }
  },
  true,
);
