import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { CATEGORIES } from '../src/data/categories.js';
import { GAMES } from '../src/data/games.js';
import { esc, safeUrl } from '../src/lib/escape.js';
import { describeRoute, renderCard, renderNav, renderView } from '../src/lib/render.js';
import { buildSections, resolveRoute } from '../src/lib/routes.js';
import { validateCatalog } from '../src/lib/validate.js';

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const devilsPlan = CATEGORIES.find((c) => c.id === 'devils-plan');

test('the real catalog passes validation, including thumbnail files', () => {
  const errors = validateCatalog({
    categories: CATEGORIES,
    games: GAMES,
    thumbnailExists: (file) => existsSync(path.join(publicDir, file)),
  });
  assert.deepEqual(errors, []);
});

test('there are two categories: Devil\'s Plan Games and Other Games', () => {
  assert.deepEqual(
    CATEGORIES.map((c) => c.name),
    ["Devil's Plan Games", 'Other Games'],
  );
});

test('Equate is the first game in Devil\'s Plan Games and links to the deployed game', () => {
  const first = GAMES.find((g) => g.category === 'devils-plan');
  assert.equal(first.id, 'equate');
  assert.equal(first.title, 'Equate');
  assert.equal(first.url, 'https://equatele.onrender.com/');
});

test('route resolution handles all, category, unknown and messy hashes', () => {
  assert.deepEqual(resolveRoute('', CATEGORIES), { type: 'all' });
  assert.deepEqual(resolveRoute('#/', CATEGORIES), { type: 'all' });
  assert.deepEqual(resolveRoute('#/devils-plan', CATEGORIES), { type: 'category', id: 'devils-plan' });
  assert.deepEqual(resolveRoute('#/OTHER', CATEGORIES), { type: 'category', id: 'other' });
  assert.deepEqual(resolveRoute('#/devils-plan?x=1', CATEGORIES), { type: 'category', id: 'devils-plan' });
  assert.deepEqual(resolveRoute('#/does-not-exist', CATEGORIES), { type: 'all' });
});

test('category filtering returns only that category\'s games', () => {
  const dp = buildSections({ type: 'category', id: 'devils-plan' }, CATEGORIES, GAMES);
  assert.equal(dp.length, 1);
  assert.ok(dp[0].games.every((g) => g.category === 'devils-plan'));

  const other = buildSections({ type: 'category', id: 'other' }, CATEGORIES, GAMES);
  assert.equal(other.length, 1);
  assert.equal(other[0].games.length, 0);
});

test('the "all" view hides empty categories and keeps category order', () => {
  const sections = buildSections({ type: 'all' }, CATEGORIES, GAMES);
  assert.deepEqual(sections.map((s) => s.category.id), ['devils-plan']);

  const more = [...GAMES, { id: 'x', title: 'X', category: 'other', description: 'd', url: 'https://x.test/' }];
  assert.deepEqual(
    buildSections({ type: 'all' }, CATEGORIES, more).map((s) => s.category.id),
    ['devils-plan', 'other'],
  );
});

test('an empty category renders a friendly empty state, not a broken grid', () => {
  const html = renderView({ type: 'category', id: 'other' }, CATEGORIES, GAMES);
  assert.match(html, /No games here yet/);
  assert.doesNotMatch(html, /class="grid"/);
});

test('the Equate card links to the game and opens in a new tab safely', () => {
  const html = renderCard(GAMES[0], devilsPlan);
  assert.match(html, /href="https:\/\/equatele\.onrender\.com\/"/);
  assert.match(html, /target="_blank" rel="noopener"/);
  assert.match(html, />Play</);
  assert.match(html, /Equate/);
  assert.match(html, /\/thumbnails\/equate\.svg/);
  assert.match(html, />New</);
});

test('the default view renders the Equate card under Devil\'s Plan Games', () => {
  const html = renderView({ type: 'all' }, CATEGORIES, GAMES);
  assert.match(html, /Devil&#39;s Plan Games/);
  assert.match(html, /1 game</);
  assert.match(html, /data-game="equate"/);
});

test('coming-soon games are not clickable', () => {
  const html = renderCard(
    { id: 'soon', title: 'Soon', category: 'other', description: 'Later.', status: 'coming-soon' },
    CATEGORIES[1],
  );
  assert.doesNotMatch(html, /<a /);
  assert.match(html, /Coming soon/);
});

test('games without a thumbnail get generated placeholder art', () => {
  const html = renderCard(
    { id: 'plain', title: 'Plain', category: 'other', description: 'd', url: 'https://x.test/' },
    CATEGORIES[1],
  );
  assert.match(html, /card__fallback/);
  assert.doesNotMatch(html, /<img/);
});

test('newTab: false opens in the same tab', () => {
  const html = renderCard(
    { id: 'same', title: 'Same', category: 'other', description: 'd', url: 'https://x.test/', newTab: false },
    CATEGORIES[1],
  );
  assert.doesNotMatch(html, /target="_blank"/);
});

test('game data cannot inject HTML or script URLs', () => {
  const html = renderCard(
    { id: 'bad', title: '<img src=x onerror=alert(1)>', category: 'other', description: '"><script>', url: 'javascript:alert(1)' },
    CATEGORIES[1],
  );
  assert.doesNotMatch(html, /<img src=x/);
  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(html, /javascript:/);
  assert.equal(safeUrl('javascript:alert(1)'), null);
  assert.equal(esc('<&>"\''), '&lt;&amp;&gt;&quot;&#39;');
});

test('navigation lists All games plus every category, with counts and the active page', () => {
  const html = renderNav(CATEGORIES, GAMES, { type: 'category', id: 'devils-plan' });
  assert.match(html, /href="#\/"[^>]*>All games<span class="nav__count">1</);
  assert.match(html, /href="#\/devils-plan"[^>]*aria-current="page"[^>]*>Devil&#39;s Plan Games<span class="nav__count">1</);
  assert.match(html, /href="#\/other"[^>]*>Other Games<span class="nav__count">0</);
  assert.equal((html.match(/aria-current="page"/g) || []).length, 1);

  const all = renderNav(CATEGORIES, GAMES, { type: 'all' });
  assert.match(all, /href="#\/"[^>]*aria-current="page"/);
});

test('route descriptions are announced with counts', () => {
  assert.equal(describeRoute({ type: 'all' }, CATEGORIES, GAMES), 'All games: 1 game');
  assert.equal(describeRoute({ type: 'category', id: 'other' }, CATEGORIES, GAMES), 'Other Games: 0 games');
});

test('validation catches the mistakes you are most likely to make', () => {
  const base = { id: 'a', title: 'A', category: 'other', description: 'd', url: 'https://a.test/' };
  const errorsFor = (game) => validateCatalog({ categories: CATEGORIES, games: [game] });

  assert.equal(errorsFor(base).length, 0);
  assert.match(errorsFor({ ...base, category: 'nope' })[0], /does not exist/);
  assert.match(errorsFor({ ...base, url: 'not a url' })[0], /url/);
  assert.match(errorsFor({ ...base, url: undefined })[0], /url/);
  assert.match(errorsFor({ ...base, status: 'bogus' })[0], /status/);
  assert.equal(errorsFor({ ...base, url: undefined, status: 'coming-soon' }).length, 0);
  assert.match(
    validateCatalog({ categories: CATEGORIES, games: [base, base] }).join('\n'),
    /duplicate game id/,
  );
  assert.match(
    validateCatalog({
      categories: CATEGORIES,
      games: [{ ...base, thumbnail: '/thumbnails/missing.png' }],
      thumbnailExists: () => false,
    })[0],
    /thumbnail file/,
  );
});
