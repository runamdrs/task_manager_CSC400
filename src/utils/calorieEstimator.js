// Rough, offline calorie estimates for a list of meal ingredients.
//
// Each food lists kcal per 100 g plus typical weights for volume and count
// units. Values are approximate (USDA-style averages) and only meant to give
// users a starting point they can adjust.

import { createFoodMatcher } from './foodMatch.js';
import { parseQuantity } from './quantityParser.js';

// kcal: per 100 g · cup: grams in one cup · each: grams in one item
// can: grams in one (drained) can · slice: grams in one slice
const FOODS = {
  // Grains & bakery
  pasta: { kcal: 371, cup: 100 },
  spaghetti: { kcal: 371, cup: 100 },
  noodle: { kcal: 138, cup: 160 },
  rice: { kcal: 130, cup: 158 },
  quinoa: { kcal: 368, cup: 170 },
  oat: { kcal: 379, cup: 80 },
  bread: { kcal: 265, each: 30, slice: 30 },
  tortilla: { kcal: 310, each: 45 },
  bagel: { kcal: 257, each: 105 },
  flour: { kcal: 364, cup: 125 },
  sugar: { kcal: 387, cup: 200 },
  honey: { kcal: 304, cup: 340 },
  'maple syrup': { kcal: 260, cup: 315 },
  granola: { kcal: 471, cup: 120 },

  // Oils, fats & sauces
  'olive oil': { kcal: 884, cup: 216 },
  'sesame oil': { kcal: 884, cup: 216 },
  oil: { kcal: 884, cup: 216 },
  butter: { kcal: 717, cup: 227 },
  'peanut butter': { kcal: 588, cup: 258 },
  tahini: { kcal: 595, cup: 240 },
  mayonnaise: { kcal: 680, cup: 220 },
  ketchup: { kcal: 101, cup: 240 },
  'soy sauce': { kcal: 53, cup: 255 },
  'tomato sauce': { kcal: 29, cup: 245 },
  salsa: { kcal: 36, cup: 260 },
  pesto: { kcal: 418, cup: 250 },
  broth: { kcal: 6, cup: 240 },
  stock: { kcal: 6, cup: 240 },
  vinegar: { kcal: 18, cup: 240 },
  'lemon juice': { kcal: 22, cup: 244 },
  'lime juice': { kcal: 25, cup: 244 },

  // Dairy & eggs
  milk: { kcal: 61, cup: 244 },
  'heavy cream': { kcal: 340, cup: 238 },
  cream: { kcal: 340, cup: 238 },
  'sour cream': { kcal: 198, cup: 230 },
  'cream cheese': { kcal: 342, cup: 232 },
  'greek yogurt': { kcal: 73, cup: 245 },
  yogurt: { kcal: 61, cup: 245 },
  parmesan: { kcal: 431, cup: 100 },
  mozzarella: { kcal: 280, cup: 113, slice: 20 },
  cheddar: { kcal: 403, cup: 113, slice: 20 },
  feta: { kcal: 264, cup: 150 },
  cheese: { kcal: 402, cup: 113, slice: 20 },
  egg: { kcal: 143, each: 50 },

  // Meat, fish & protein
  'chicken breast': { kcal: 165, each: 174 },
  'chicken thigh': { kcal: 209, each: 115 },
  chicken: { kcal: 190, each: 150, cup: 140 },
  'ground turkey': { kcal: 170 },
  turkey: { kcal: 160, slice: 28 },
  'ground beef': { kcal: 250 },
  beef: { kcal: 250 },
  steak: { kcal: 271, each: 225 },
  pork: { kcal: 242, each: 150 },
  bacon: { kcal: 541, slice: 8, each: 8 },
  ham: { kcal: 145, slice: 28 },
  sausage: { kcal: 301, each: 75 },
  salmon: { kcal: 208, each: 170 },
  tuna: { kcal: 132, can: 140 },
  shrimp: { kcal: 99, cup: 145 },
  tofu: { kcal: 76, cup: 250 },

  // Beans & legumes
  chickpea: { kcal: 164, cup: 164, can: 240 },
  'kidney bean': { kcal: 127, cup: 177, can: 240 },
  'black bean': { kcal: 132, cup: 172, can: 240 },
  bean: { kcal: 130, cup: 175, can: 240 },
  lentil: { kcal: 116, cup: 198 },

  // Vegetables
  'sweet potato': { kcal: 86, each: 130, cup: 133 },
  potato: { kcal: 77, each: 213, cup: 150 },
  'diced tomato': { kcal: 21, cup: 240, can: 411 },
  tomato: { kcal: 18, each: 123, cup: 180 },
  onion: { kcal: 40, each: 110, cup: 160 },
  garlic: { kcal: 149, each: 3, clove: 3 },
  carrot: { kcal: 41, each: 61, cup: 128 },
  broccoli: { kcal: 34, cup: 91, each: 150 },
  'bell pepper': { kcal: 31, each: 120, cup: 149 },
  pepper: { kcal: 31, each: 120, cup: 149 },
  spinach: { kcal: 23, cup: 30 },
  kale: { kcal: 49, cup: 21 },
  lettuce: { kcal: 15, cup: 36 },
  cucumber: { kcal: 15, each: 300, cup: 120 },
  zucchini: { kcal: 17, each: 196, cup: 124 },
  mushroom: { kcal: 22, cup: 70, each: 18 },
  corn: { kcal: 86, cup: 145, can: 250 },
  pea: { kcal: 81, cup: 145 },
  avocado: { kcal: 160, each: 150 },
  'fresh herb': { kcal: 40, cup: 16 },

  // Fruit
  apple: { kcal: 52, each: 182 },
  banana: { kcal: 89, each: 118 },
  lemon: { kcal: 29, each: 58 },
  lime: { kcal: 30, each: 67 },
  orange: { kcal: 47, each: 131 },
  berry: { kcal: 57, cup: 148 },
  blueberry: { kcal: 57, cup: 148 },
  strawberry: { kcal: 32, cup: 152 },
  raspberry: { kcal: 52, cup: 123 },

  // Nuts & seeds
  'chia seed': { kcal: 486, cup: 192 },
  almond: { kcal: 579, cup: 143 },
  walnut: { kcal: 654, cup: 117 },
  peanut: { kcal: 567, cup: 146 },
  nut: { kcal: 600, cup: 140 },

  // Spices & seasoning (tiny amounts, but counted when measured)
  'chili powder': { kcal: 282, cup: 128 },
  cumin: { kcal: 375, cup: 96 },
  paprika: { kcal: 282, cup: 110 },
  cinnamon: { kcal: 247, cup: 125 },
  'black pepper': { kcal: 251, cup: 110 },
  salt: { kcal: 0, cup: 290 },
};

const matchFood = createFoodMatcher(Object.keys(FOODS));

const SIZE_FACTORS = { small: 0.7, medium: 1, large: 1.3, whole: 1 };

// Grams for weight units, and cup fractions for volume units (1 cup = 240 mL).
// Volume is converted to grams through each food's `cup` weight, since a cup
// of flour and a cup of honey weigh very different amounts.
const WEIGHT_UNITS = {
  g: 1, gram: 1, grams: 1,
  kg: 1000, kilogram: 1000, kilograms: 1000,
  oz: 28.35, ounce: 28.35, ounces: 28.35,
  lb: 453.6, lbs: 453.6, pound: 453.6, pounds: 453.6,
};
const VOLUME_UNITS = {
  cup: 1, cups: 1,
  tbsp: 1 / 16, tablespoon: 1 / 16, tablespoons: 1 / 16,
  tsp: 1 / 48, teaspoon: 1 / 48, teaspoons: 1 / 48,
  ml: 1 / 240, milliliter: 1 / 240, milliliters: 1 / 240,
  l: 1000 / 240, liter: 1000 / 240, liters: 1000 / 240,
};
// Quantities that are effectively zero calories; such ingredients count as
// matched (not "unmatched") but add nothing.
const NEGLIGIBLE = /\b(to taste|pinch|dash|as needed|optional)\b/i;

/** Finds the food entry for an ingredient name, or null. */
export function findFood(name) {
  const match = matchFood(name);
  return match ? FOODS[match] : null;
}

// Converts an amount plus its unit text to grams of `food`. Only the first word
// of the suffix is treated as the unit. When a food has no weight listed for
// that unit, a generic default (150 g cup, 400 g can, 100 g item) is used.
function gramsFor(food, amount, suffix) {
  const words = suffix
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const unit = words[0] ?? '';

  if (unit in WEIGHT_UNITS) return amount * WEIGHT_UNITS[unit];
  if (unit in VOLUME_UNITS) return amount * VOLUME_UNITS[unit] * (food.cup ?? 150);
  if (unit === 'can' || unit === 'cans') return amount * (food.can ?? 400);
  if (unit === 'clove' || unit === 'cloves') return amount * (food.clove ?? 3);
  if (unit === 'slice' || unit === 'slices') return amount * (food.slice ?? food.each ?? 30);

  // Counted items: "2", "1 medium", "3 large eggs".
  const size = words.find((word) => word in SIZE_FACTORS);
  return amount * (food.each ?? 100) * (size ? SIZE_FACTORS[size] : 1);
}

/**
 * Estimates total calories for meal ingredients (`[{ name, quantity }]`).
 * Returns `{ calories, matchedCount, countedCount, unmatched }`, where
 * `unmatched` lists ingredient names that couldn't be estimated.
 * `countedCount` is the number of named ingredients (blank rows are ignored),
 * so callers can show "matched X of Y".
 */
export function estimateCalories(ingredients) {
  let calories = 0;
  let matchedCount = 0;
  const unmatched = [];
  const named = ingredients.filter((ingredient) => ingredient.name?.trim());

  named.forEach((ingredient) => {
    const name = ingredient.name.trim();
    const quantity = (ingredient.quantity ?? '').trim();
    const food = findFood(name);

    if (food && NEGLIGIBLE.test(quantity)) {
      matchedCount += 1;
      return;
    }

    const parsed = parseQuantity(quantity);
    if (!food || !parsed) {
      unmatched.push(name);
      return;
    }

    calories += (gramsFor(food, parsed.amount, parsed.suffix) * food.kcal) / 100;
    matchedCount += 1;
  });

  return {
    calories: Math.round(calories),
    matchedCount,
    countedCount: named.length,
    unmatched,
  };
}
