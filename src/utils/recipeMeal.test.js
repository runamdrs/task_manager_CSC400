import { describe, expect, it } from 'vitest';
import {
  createMealFromRecipe,
  getCaloriesPerServing,
  getRecipeIngredients,
} from './recipeMeal.js';

describe('createMealFromRecipe', () => {
  const recipe = {
    id: 'overnight-oats',
    title: 'Overnight Oats',
    prepMinutes: 5,
    cookMinutes: 0,
    imageUrl: '/oats.jpg',
    ingredients: [
      { name: 'Rolled oats', amount: '1/2 cup' },
      { name: 'Milk', quantity: '1 cup' },
    ],
  };

  it('uses the selected date and category instead of the recipe meal type', () => {
    expect(createMealFromRecipe(recipe, '2026-11-23', 'Dinner')).toEqual({
      recipeId: 'overnight-oats',
      name: 'Overnight Oats',
      date: '2026-11-23',
      category: 'Dinner',
      ingredients: [
        { name: 'Rolled oats', quantity: '1/2 cup' },
        { name: 'Milk', quantity: '1 cup' },
      ],
      preparationTime: 5,
      image: '/oats.jpg',
    });
  });

  it('preserves an existing meal id when replacing its recipe', () => {
    expect(
      createMealFromRecipe(recipe, '2026-11-23', 'Lunch', 'meal-1').id
    ).toBe('meal-1');
  });
});

describe('servings and calories', () => {
  const recipe = {
    id: 'pasta',
    title: 'Pasta',
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 2,
    caloriesPerServing: 650,
    imageUrl: '',
    ingredients: [
      { name: 'Pasta', amount: '250 g' },
      { name: 'Heavy cream', amount: '1/2 cup' },
      { name: 'Salt', amount: 'to taste' },
    ],
  };

  it('scales ingredient amounts to the chosen servings', () => {
    expect(getRecipeIngredients(recipe, 4)).toEqual([
      { name: 'Pasta', quantity: '500 g' },
      { name: 'Heavy cream', quantity: '1 cup' },
      { name: 'Salt', quantity: 'to taste' },
    ]);
    expect(getRecipeIngredients(recipe, 1)[1].quantity).toBe('1/4 cup');
  });

  it('stores the chosen servings on the meal', () => {
    const meal = createMealFromRecipe(recipe, '2026-11-23', 'Dinner', undefined, 3);
    expect(meal.servings).toBe(3);
    expect(meal.ingredients[0].quantity).toBe('375 g');
    expect(createMealFromRecipe(recipe, '2026-11-23', 'Dinner').servings).toBe(2);
  });

  it('reports calories per serving only when the recipe lists them', () => {
    expect(getCaloriesPerServing(recipe)).toBe(650);
    expect(getCaloriesPerServing({ ...recipe, caloriesPerServing: undefined })).toBeNull();
    expect(getCaloriesPerServing(null)).toBeNull();
  });
});
