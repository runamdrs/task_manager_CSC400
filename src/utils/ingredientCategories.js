// Assigns each ingredient a grocery-aisle category so the Grocery List can be
// grouped the way a shopper walks a supermarket.
//
// Categories are DERIVED from the ingredient name, not stored on the
// ingredient. Recipe ingredients carry only a name and an amount, and meals
// typed by hand in the Meal Planner carry whatever the user wrote, so there is
// no field to read and nothing to migrate. Deriving also means a free-form
// ingredient lands in a sensible aisle without the user categorizing it.
//
// Lookup order: exact match on the normalized name, then the first matching
// keyword, then 'Other'. Keywords are ordered so a more specific rule wins —
// "chicken broth" is pantry stock, not poultry — and anything unrecognized
// falls to 'Other' rather than being guessed into the wrong aisle.

import { normalizeIngredientName } from './ingredientQuantities.js';

/** Display order on the Grocery List: roughly the order of a supermarket. */
export const GROCERY_CATEGORIES = [
  'Produce',
  'Meat & Seafood',
  'Dairy & Eggs',
  'Bakery',
  'Pantry',
  'Spices & Seasoning',
  'Frozen',
  'Other',
];

export const OTHER_CATEGORY = 'Other';

// Exact matches. Covers every ingredient currently in src/data/recipes.js.
const CATEGORY_BY_INGREDIENT = new Map(Object.entries({
  // Produce
  'bell peppers': 'Produce',
  berries: 'Produce',
  broccoli: 'Produce',
  carrots: 'Produce',
  'fresh herbs': 'Produce',
  garlic: 'Produce',
  kale: 'Produce',
  lemon: 'Produce',
  onion: 'Produce',
  'sweet potato': 'Produce',
  // Meat & Seafood
  'chicken breasts': 'Meat & Seafood',
  'ground turkey': 'Meat & Seafood',
  // Dairy & Eggs
  'greek yogurt': 'Dairy & Eggs',
  'heavy cream': 'Dairy & Eggs',
  milk: 'Dairy & Eggs',
  parmesan: 'Dairy & Eggs',
  // Pantry
  'chia seeds': 'Pantry',
  'chicken broth': 'Pantry',
  chickpeas: 'Pantry',
  'diced tomatoes': 'Pantry',
  honey: 'Pantry',
  'kidney beans': 'Pantry',
  'lemon juice': 'Pantry',
  'olive oil': 'Pantry',
  pasta: 'Pantry',
  quinoa: 'Pantry',
  rice: 'Pantry',
  'rolled oats': 'Pantry',
  'sesame oil': 'Pantry',
  'soy sauce': 'Pantry',
  tahini: 'Pantry',
  'tomato sauce': 'Pantry',
  // Spices & Seasoning
  'chili powder': 'Spices & Seasoning',
  cumin: 'Spices & Seasoning',
  'salt and pepper': 'Spices & Seasoning',
}));

// Keyword rules for ingredients that are not in the table above, such as those
// typed into a free-form meal. Evaluated in order, so earlier rules win.
// A keyword must END a word (optionally plus "s"/"es"): "berries" still hits
// "strawberries" and "milk" hits "buttermilk", but "egg" no longer hits
// "eggplant".
const CATEGORY_KEYWORDS = [
  // Specific compounds first, so they beat the broader rules below.
  ['black pepper', 'Spices & Seasoning'],
  ['white pepper', 'Spices & Seasoning'],
  ['pepper flakes', 'Spices & Seasoning'],
  ['peppercorn', 'Spices & Seasoning'],
  ['eggplant', 'Produce'],
  ['broth', 'Pantry'],
  ['stock', 'Pantry'],
  ['sauce', 'Pantry'],
  ['juice', 'Pantry'],
  ['oil', 'Pantry'],
  ['vinegar', 'Pantry'],
  ['powder', 'Spices & Seasoning'],
  ['frozen', 'Frozen'],
  // Produce
  ['pepper', 'Produce'],
  ['tomato', 'Produce'],
  ['potato', 'Produce'],
  ['onion', 'Produce'],
  ['garlic', 'Produce'],
  ['lettuce', 'Produce'],
  ['spinach', 'Produce'],
  ['cucumber', 'Produce'],
  ['avocado', 'Produce'],
  ['banana', 'Produce'],
  ['apple', 'Produce'],
  ['berry', 'Produce'],
  ['berries', 'Produce'],
  ['lemon', 'Produce'],
  ['lime', 'Produce'],
  ['herb', 'Produce'],
  ['mushroom', 'Produce'],
  ['zucchini', 'Produce'],
  ['celery', 'Produce'],
  ['cabbage', 'Produce'],
  ['ginger', 'Produce'],
  // Meat & Seafood
  ['chicken', 'Meat & Seafood'],
  ['turkey', 'Meat & Seafood'],
  ['beef', 'Meat & Seafood'],
  ['pork', 'Meat & Seafood'],
  ['bacon', 'Meat & Seafood'],
  ['sausage', 'Meat & Seafood'],
  ['salmon', 'Meat & Seafood'],
  ['shrimp', 'Meat & Seafood'],
  ['tuna', 'Meat & Seafood'],
  ['fish', 'Meat & Seafood'],
  // Dairy & Eggs
  ['milk', 'Dairy & Eggs'],
  ['cheese', 'Dairy & Eggs'],
  ['yogurt', 'Dairy & Eggs'],
  ['yoghurt', 'Dairy & Eggs'],
  ['butter', 'Dairy & Eggs'],
  ['cream', 'Dairy & Eggs'],
  ['egg', 'Dairy & Eggs'],
  // Bakery
  ['bread', 'Bakery'],
  ['tortilla', 'Bakery'],
  ['bagel', 'Bakery'],
  ['bun', 'Bakery'],
  ['roll', 'Bakery'],
  ['pita', 'Bakery'],
  // Pantry
  ['pasta', 'Pantry'],
  ['noodle', 'Pantry'],
  ['rice', 'Pantry'],
  ['bean', 'Pantry'],
  ['lentil', 'Pantry'],
  ['flour', 'Pantry'],
  ['sugar', 'Pantry'],
  ['oats', 'Pantry'],
  ['cereal', 'Pantry'],
  ['nut', 'Pantry'],
  ['seed', 'Pantry'],
  ['canned', 'Pantry'],
  // Spices & Seasoning
  ['salt', 'Spices & Seasoning'],
  ['spice', 'Spices & Seasoning'],
  ['cumin', 'Spices & Seasoning'],
  ['paprika', 'Spices & Seasoning'],
  ['cinnamon', 'Spices & Seasoning'],
  ['oregano', 'Spices & Seasoning'],
];

// Precompiled: the term, then an optional plural ending, then a word boundary.
const KEYWORD_PATTERNS = CATEGORY_KEYWORDS.map(([term, category]) => ({
  pattern: new RegExp(`${term}(?:e?s)?\\b`),
  category,
}));

/**
 * The grocery-aisle category for an ingredient name.
 * Returns 'Other' when the name is empty or unrecognized.
 */
export function getIngredientCategory(name) {
  if (typeof name !== 'string') return OTHER_CATEGORY;

  const key = normalizeIngredientName(name);
  if (!key) return OTHER_CATEGORY;

  const exact = CATEGORY_BY_INGREDIENT.get(key);
  if (exact) return exact;

  const keyword = KEYWORD_PATTERNS.find(({ pattern }) => pattern.test(key));
  return keyword ? keyword.category : OTHER_CATEGORY;
}
