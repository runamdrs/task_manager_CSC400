// Shared food-name matching used by the calorie estimator and food icons.

// Rough English singular so "tomatoes", "berries" and "eggs" match the singular
// keys. Short words and "-ss" words ("glass") are left alone.
function singularize(word) {
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('oes')) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) return word.slice(0, -1);
  return word;
}

/**
 * Returns a matcher that finds which of `keys` (lowercase, singular food
 * names) an ingredient name refers to, or null.
 *
 * English names end with the main food ("chicken broth" is broth), so the
 * match that ends last wins; among those, the longest ("olive oil" > "oil").
 */
export function createFoodMatcher(keys) {
  const sortedKeys = [...keys].sort((a, b) => b.length - a.length);

  return function matchFood(name) {
    const words = String(name ?? '')
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .map(singularize);
    // Padding with spaces makes ` ${key} ` a whole-word search, so "oat" does
    // not match inside "coat" and "pea" does not match inside "peanut".
    const normalized = ` ${words.join(' ')} `;

    let best = null;
    let bestEnd = -1;
    sortedKeys.forEach((key) => {
      const index = normalized.lastIndexOf(` ${key} `);
      if (index === -1) return;
      const end = index + key.length;
      if (end > bestEnd) {
        best = key;
        bestEnd = end;
      }
    });
    return best;
  };
}
