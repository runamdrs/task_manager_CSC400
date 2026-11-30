import { describe, expect, it } from 'vitest';
import { moveMeal } from './moveMeal.js';

const meals = [
  { id: 'a', name: 'Oats', date: '2026-11-23', category: 'Breakfast' },
  { id: 'b', name: 'Pasta', date: '2026-11-24', category: 'Dinner' },
];

describe('moveMeal', () => {
  it('moves a meal into an empty slot', () => {
    const result = moveMeal(meals, 'a', '2026-11-25', 'Lunch');
    expect(result.find((meal) => meal.id === 'a')).toMatchObject({ date: '2026-11-25', category: 'Lunch' });
    expect(result.find((meal) => meal.id === 'b')).toBe(meals[1]);
  });

  it('swaps two meals when the target slot is taken', () => {
    const result = moveMeal(meals, 'a', '2026-11-24', 'Dinner');
    expect(result.find((meal) => meal.id === 'a')).toMatchObject({ date: '2026-11-24', category: 'Dinner' });
    expect(result.find((meal) => meal.id === 'b')).toMatchObject({ date: '2026-11-23', category: 'Breakfast' });
  });

  it('leaves the plan untouched for the same slot or an unknown meal', () => {
    expect(moveMeal(meals, 'a', '2026-11-23', 'Breakfast')).toBe(meals);
    expect(moveMeal(meals, 'zzz', '2026-11-23', 'Lunch')).toBeNull();
  });
});
