/**
 * Read a build-time environment variable (Vite exposes variables that start
 * with VITE_). Falls back to the given default when the variable is missing or
 * blank. Safe to import from plain Node (validation script and tests), where
 * `import.meta.env` does not exist.
 */
export function env(key, fallback) {
  const value = import.meta.env?.[key];
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}
