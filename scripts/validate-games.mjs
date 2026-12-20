// Runs before every build. Fails with a readable message if games.js or
// categories.js contains a mistake (bad URL, unknown category, missing thumbnail).
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES } from '../src/data/categories.js';
import { GAMES } from '../src/data/games.js';
import { validateCatalog } from '../src/lib/validate.js';

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');

const errors = validateCatalog({
  categories: CATEGORIES,
  games: GAMES,
  thumbnailExists: (file) => existsSync(path.join(publicDir, file)),
});

if (errors.length > 0) {
  console.error('\nGame catalog has problems:\n');
  for (const message of errors) console.error(`  - ${message}`);
  console.error('\nFix them in src/data/games.js or src/data/categories.js.\n');
  process.exit(1);
}

console.log(`Game catalog OK: ${GAMES.length} game(s) in ${CATEGORIES.length} categories.`);
