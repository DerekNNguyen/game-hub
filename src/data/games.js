import { env } from '../lib/env.js';

/**
 * Every game on the hub lives in this list. Cards are generated from it.
 *
 * To add a game, add an object to GAMES with:
 *   id           Unique slug (lowercase letters, numbers, hyphens).
 *   title        Name shown on the card.
 *   category     The `id` of a category from categories.js.
 *   description  One or two sentences.
 *   thumbnail    Path to an image in /public (for example '/thumbnails/my-game.png').
 *                Recommended size: 800 x 500. Optional: a colored placeholder
 *                is generated if you leave it out.
 *   url          Where the game is hosted (a full https:// address).
 *
 * Optional fields:
 *   status       'new', 'updated' or 'coming-soon'. Coming soon cards are not clickable
 *                and do not need a url.
 *   newTab       Set to false to open the game in the same tab. Defaults to true.
 *
 * Games appear in the order listed here, within their category.
 */
export const GAMES = [
  {
    id: 'equate',
    title: 'Equate',
    category: 'devils-plan',
    description:
      'A two-player equation Wordle. Guess the hidden equation using tile feedback, and outthink your opponent.',
    thumbnail: '/thumbnails/equate.svg',
    // To point the card at a different address, either edit this URL or set
    // VITE_EQUATE_URL in your environment (see README). This is the only place
    // the address is defined.
    url: env('VITE_EQUATE_URL', 'https://equatele.onrender.com/'),
    status: 'new',
  },
];
