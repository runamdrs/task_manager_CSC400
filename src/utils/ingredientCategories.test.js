import { describe, expect, it } from 'vitest';
import { RECIPES } from '../data/recipes.js';
import {
  GROCERY_CATEGORIES,
  getIngredientCategory,
  OTHER_CATEGORY,
} from './ingredientCategories.js';

describe('getIngredientCategory', () => {
  it('categorizes known ingredients by exact name', () => {
    expect(getIngredientCategory('Broccoli')).toBe('Produce');
    expect(getIngredientCategory('Chicken breasts')).toBe('Meat & Seafood');
    expect(getIngredientCategory('Greek yogurt')).toBe('Dairy & Eggs');
    expect(getIngredientCategory('Rolled oats')).toBe('Pantry');
    expect(getIngredientCategory('Cumin')).toBe('Spices & Seasoning');
  });

  it('ignores case and surrounding whitespace', () => {
    expect(getIngredientCategory('  SWEET   potato ')).toBe('Produce');
  });

  it('falls back to keywords for ingredients it has no exact entry for', () => {
    expect(getIngredientCategory('Sourdough bread')).toBe('Bakery');
    expect(getIngredientCategory('Smoked salmon fillet')).toBe('Meat & Seafood');
    expect(getIngredientCategory('Cheddar cheese')).toBe('Dairy & Eggs');
    expect(getIngredientCategory('Baby spinach')).toBe('Produce');
  });

  it('prefers the more specific keyword when two could match', () => {
    // "broth" must win over "chicken", or stock lands in the meat aisle.
    expect(getIngredientCategory('Chicken broth')).toBe('Pantry');
    expect(getIngredientCategory('Beef stock')).toBe('Pantry');
    // "oil" must win over "olive"-style produce matches.
    expect(getIngredientCategory('Sunflower oil')).toBe('Pantry');
    // "powder" must win over "garlic".
    expect(getIngredientCategory('Garlic powder')).toBe('Spices & Seasoning');
  });

  it('matches keywords at the end of a word, not inside one', () => {
    expect(getIngredientCategory('Eggplant')).toBe('Produce');
    expect(getIngredientCategory('Black pepper')).toBe('Spices & Seasoning');
    expect(getIngredientCategory('Cracked black peppercorns')).toBe('Spices & Seasoning');
    expect(getIngredientCategory('Red bell peppers')).toBe('Produce');
    expect(getIngredientCategory('Free-range eggs')).toBe('Dairy & Eggs');
    expect(getIngredientCategory('Fresh strawberries')).toBe('Produce');
    expect(getIngredientCategory('Buttermilk')).toBe('Dairy & Eggs');
    expect(getIngredientCategory('Cherry tomatoes')).toBe('Produce');
  });

  it('returns Other for empty, missing or unrecognized names', () => {
    expect(getIngredientCategory('')).toBe(OTHER_CATEGORY);
    expect(getIngredientCategory('   ')).toBe(OTHER_CATEGORY);
    expect(getIngredientCategory(undefined)).toBe(OTHER_CATEGORY);
    expect(getIngredientCategory(null)).toBe(OTHER_CATEGORY);
    expect(getIngredientCategory(42)).toBe(OTHER_CATEGORY);
    expect(getIngredientCategory('Gochujang')).toBe(OTHER_CATEGORY);
  });

  it('only ever returns a category the Grocery List knows how to display', () => {
    const names = ['Broccoli', 'Chicken broth', 'Gochujang', '', 'Sourdough bread'];
    names.forEach((name) => {
      expect(GROCERY_CATEGORIES).toContain(getIngredientCategory(name));
    });
  });

  it('assigns a real category to every ingredient in the recipe library', () => {
    const uncategorized = RECIPES.flatMap((recipe) => recipe.ingredients)
      .map((ingredient) => ingredient.name)
      .filter((name) => getIngredientCategory(name) === OTHER_CATEGORY);

    expect(uncategorized).toEqual([]);
  });
});
