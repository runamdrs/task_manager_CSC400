import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  loadUserRecipes,
  saveUserRecipes,
  USER_RECIPES_STORAGE_KEY,
} from './recipeStorage.js';

function createStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
}

const recipe = {
  id: 'user-recipe-1',
  title: 'Apple and almond snack',
  description: '',
  imageUrl: 'data:image/png;base64,aW1hZ2U=',
  tags: ['Vegetarian', 'Gluten-Free'],
  mealType: 'Snack',
  prepMinutes: 5,
  cookMinutes: 0,
  servings: 1,
  ingredients: [{ name: 'Apple', amount: '1 medium' }],
  steps: ['Slice the apple and serve with almonds.'],
};

describe('recipeStorage', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts with no user-created recipes and persists valid recipes', () => {
    expect(loadUserRecipes()).toEqual([]);
    saveUserRecipes([recipe]);
    expect(loadUserRecipes()).toEqual([recipe]);
  });

  it('rejects invalid stored data instead of silently dropping recipes', () => {
    localStorage.setItem(USER_RECIPES_STORAGE_KEY, '{invalid json');
    expect(() => loadUserRecipes()).toThrow(
      'Saved recipe data could not be read because its format is invalid.'
    );
  });

  it('rejects recipes with invalid categories or duplicate ids', () => {
    expect(() => saveUserRecipes([{ ...recipe, mealType: 'Dessert' }])).toThrow(
      'Saved recipe data could not be read because its format is invalid.'
    );
    expect(() => saveUserRecipes([recipe, recipe])).toThrow(
      'Saved recipe data could not be read because its format is invalid.'
    );
  });
});
