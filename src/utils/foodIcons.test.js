import { describe, expect, it } from 'vitest';
import { RECIPES } from '../data/recipes.js';
import { getIngredientCategory } from './ingredientCategories.js';
import { getFoodIcon } from './foodIcons.js';

describe('getFoodIcon', () => {
  it('matches common foods by name, including plurals and descriptors', () => {
    expect(getFoodIcon('Carrots', 'Produce')).toBe('🥕');
    expect(getFoodIcon('Large eggs', 'Dairy & Eggs')).toBe('🥚');
    expect(getFoodIcon('Sweet potato', 'Produce')).toBe('🍠');
    expect(getFoodIcon('Chicken broth', 'Pantry')).toBe('🥣');
    expect(getFoodIcon('Paper towels', 'Other')).toBe('🧻');
  });

  it('falls back to the aisle icon, then a cart', () => {
    expect(getFoodIcon('Dragon fruit', 'Produce')).toBe('🥬');
    expect(getFoodIcon('Mystery item', 'Not an aisle')).toBe('🛒');
  });

  it('gives every built-in recipe ingredient a specific icon', () => {
    const fallbackIcons = new Set(['🛒']);
    RECIPES.flatMap((recipe) => recipe.ingredients).forEach(({ name }) => {
      expect(fallbackIcons.has(getFoodIcon(name, getIngredientCategory(name)))).toBe(false);
    });
  });
});
