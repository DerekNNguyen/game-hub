/**
 * Categories, in the order they appear on the site.
 *
 * To add a category, add an object here. Nothing else needs to change.
 *   id          URL-safe slug, lowercase letters, numbers and hyphens. Used in the
 *               address (#/your-id) and in each game's `category` field.
 *   name        Heading and navigation label.
 *   description One sentence shown under the heading.
 *   accent      Hex color used for that category's buttons, badges and glow.
 *
 * Categories with no games are hidden from the "All games" view and show a
 * friendly empty state when opened directly.
 */
export const CATEGORIES = [
  {
    id: 'devils-plan',
    name: "Devil's Plan Games",
    description: "Strategy, logic and word games in the spirit of The Devil's Plan.",
    accent: '#E0B04F',
  },
  {
    id: 'other',
    name: 'Other Games',
    description: 'Quick games, experiments and everything else.',
    accent: '#4FC3B5',
  },
];
