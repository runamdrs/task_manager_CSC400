import { describe, expect, it } from 'vitest';
import { estimateCalories, findFood } from './calorieEstimator.js';

describe('findFood', () => {
  it('matches the main food at the end of the name', () => {
    expect(findFood('Chicken broth')).toBe(findFood('broth'));
    expect(findFood('Extra virgin olive oil')).toBe(findFood('olive oil'));
    expect(findFood('Sweet potatoes')).toBe(findFood('sweet potato'));
    expect(findFood('Fresh blueberries')).toBe(findFood('blueberry'));
  });

  it('returns null for unknown foods', () => {
    expect(findFood('Dragon fruit jam')).toBeNull();
  });
});

describe('estimateCalories', () => {
  it('converts weights, volumes and counts', () => {
    expect(estimateCalories([{ name: 'Pasta', quantity: '100 g' }]).calories).toBe(371);
    expect(estimateCalories([{ name: 'Olive oil', quantity: '1 tbsp' }]).calories).toBe(119);
    expect(estimateCalories([{ name: 'Eggs', quantity: '2' }]).calories).toBe(143);
    expect(estimateCalories([{ name: 'Milk', quantity: '1 cup' }]).calories).toBe(149);
  });

  it('treats "to taste" seasonings as negligible and reports unknown items', () => {
    const result = estimateCalories([
      { name: 'Rice', quantity: '1 cup' },
      { name: 'Salt and pepper', quantity: 'to taste' },
      { name: 'Mystery sauce', quantity: '2 tbsp' },
      { name: 'Onion', quantity: '' },
      { name: '', quantity: '1 cup' },
    ]);
    expect(result.calories).toBe(205);
    expect(result.matchedCount).toBe(2);
    expect(result.countedCount).toBe(4);
    expect(result.unmatched).toEqual(['Mystery sauce', 'Onion']);
  });
});
