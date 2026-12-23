
import { env } from '../lib/env.js';

/**
 * Every game on the hub lives in this list.
 * Games appear in the order listed within their category.
 */
export const GAMES = [
  {
    id: 'equate',
    title: 'Equate',
    category: 'devils-plan',
    description:
      'A two-player equation Wordle. Guess the hidden equation using tile feedback, and outthink your opponent.',
    thumbnail: '/thumbnails/equate.svg',
    url: env('VITE_EQUATE_URL', 'https://equatele.onrender.com/'),
    status: 'new',
  },
  {
    id: 'rules-race',
    title: 'Rules Race',
    category: 'devils-plan',
    description:
      'A competitive rules-based game inspired by The Devil’s Plan. Test your understanding, strategy and decision-making.',
    url: 'https://rules-race-meu0.onrender.com/',
  },
  {
    id: 'fragments-of-memory',
    title: 'Fragments of Memory',
    category: 'devils-plan',
    description:
      'A memory and deduction game inspired by The Devil’s Plan. Piece together information and test your recall.',
    url: 'https://fragments-of-memory.onrender.com/',
  },
  {
    id: 'secret-number',
    title: 'Secret Number',
    category: 'devils-plan',
    description:
      'A strategic number-guessing game where players use clues and deduction to uncover the secret number.',
    url: 'https://secret-number-cfpg.onrender.com/',
  },
  {
    id: 'family-feud',
    title: 'Family Feud',
    category: 'other',
    description:
      'A survey-based guessing game where players try to uncover the most popular answers.',
    url: 'https://family-feud-xvdb.onrender.com/',
  },
];
