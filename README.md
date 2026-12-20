# Playroom: game hub

A static website that organizes your web games into categories and launches each one from a card. The hub only links to your games. Each game stays its own project and keeps its own Render deployment.

Built with Vite and plain JavaScript. No framework, no server code.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev        # development server at http://localhost:5173
```

Other commands:

| Command            | What it does                                                         |
| ------------------ | -------------------------------------------------------------------- |
| `npm run build`    | Checks the game list, then builds the site into `dist/`              |
| `npm start`        | Serves the built site (uses the `PORT` variable, default 4173)       |
| `npm test`         | Tests navigation, category filtering, card links and the game list   |
| `npm run validate` | Checks only the game list for mistakes                               |

## Add a game

Open `src/data/games.js` and add an object to the `GAMES` list:

```js
{
  id: 'my-game',                         // unique, lowercase, hyphens
  title: 'My Game',
  category: 'other',                     // a category id from categories.js
  description: 'One or two sentences about the game.',
  thumbnail: '/thumbnails/my-game.png',  // file in public/thumbnails (800 x 500 works well)
  url: 'https://my-game.onrender.com/',
  status: 'new',                         // optional: 'new', 'updated' or 'coming-soon'
}
```

Then put the thumbnail image in `public/thumbnails/`. That's all. The card, the navigation counts and the category filtering update on their own.

- No thumbnail yet? Leave out the `thumbnail` line and the card gets generated colored artwork.
- `status: 'coming-soon'` shows a card that isn't clickable and doesn't need a `url`.
- Add `newTab: false` to open a game in the same tab. By default games open in a new tab so the hub stays open.
- Games appear in the order you list them.

`npm run build` and `npm test` check the list and stop with a plain message if something is wrong, such as a misspelled category, a bad URL or a missing thumbnail file.

## Add a category

Open `src/data/categories.js` and add an object:

```js
{
  id: 'puzzles',
  name: 'Puzzle Games',
  description: 'Short puzzles you can finish in a few minutes.',
  accent: '#B07CFF',   // color for this category's buttons, badges and glow
}
```

Use that `id` in a game's `category` field. The category appears in the navigation automatically. Categories with no games are hidden from "All games" and show a friendly empty message if opened directly.

## Change the Equate address

The address is defined in one place: the `url` of the Equate entry in `src/data/games.js`. It currently points to `https://equatele.onrender.com/`.

You can change it either way:

1. Edit the URL in `src/data/games.js`.
2. Or set the `VITE_EQUATE_URL` environment variable (in a local `.env` file, or in Render). It overrides the URL in the file. Vite reads it at build time, so redeploy after changing it.

## Change the site name and wording

`src/config/site.js` holds the site name, headline and footer text. The same name is also in the page title and description in `index.html`.

## Deploy to Render

This is a static site, so Render hosts it for free.

### Option A: Blueprint

1. Push this project to its own GitHub repository (separate from your games).
2. In Render choose **New > Blueprint** and select the repository.
3. Render reads `render.yaml` and creates the static site.

### Option B: Manual

1. Push this project to GitHub.
2. In Render choose **New > Static Site** and select the repository.
3. Use these settings:
   - **Build Command:** `npm ci && npm run build`
   - **Publish Directory:** `dist`
4. Add an environment variable `NODE_VERSION` with value `22`.

Navigation uses `#/category` addresses, so no redirect or rewrite rules are needed.

### Running as a web service instead

If you would rather deploy as a **Web Service**, use build command `npm ci && npm run build` and start command `npm start`. The server reads Render's `PORT` variable automatically.

## Project structure

```
index.html               Page shell
render.yaml              Render Blueprint (static site)
public/
  favicon.svg
  thumbnails/            Game cover images
scripts/
  validate-games.mjs     Build-time check of the game list
src/
  main.js                Starts the app, handles navigation
  config/site.js         Site name and wording
  data/categories.js     Categories (edit to add one)
  data/games.js          Games (edit to add one)
  lib/                   Rendering, routing and validation logic
  styles/                Design tokens, base styles, components
tests/
  hub.test.mjs           Navigation, filtering and link checks
```
