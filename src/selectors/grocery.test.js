import { describe, expect, it } from 'vitest';
import { getPurchaseKey } from '../services/groceryStorage.js';
import {
  buildGroceryItems,
  getTodayPrep,
  getWeeklyGroceries,
  groupGroceryItemsByCategory,
  indexRecipes,
  pruneFinishedCustomItems,
} from './grocery.js';

// Test-only fixtures, shaped like real planned meals and recipes.
const TODAY = '2026-11-05'; // Thursday
const WEEK_START = '2026-11-02'; // Monday

function meal(id, date, category, ingredients, extra = {}) {
  return { id, name: `Meal ${id}`, date, category, ingredients, preparationTime: 10, image: '', ...extra };
}

const recipesById = indexRecipes([
  {
    id: 'r1',
    title: 'Test Recipe',
    ingredients: [
      { name: 'Rice', amount: '1 cup' },
      { name: 'Garlic', amount: '2 cloves' },
    ],
    steps: [],
  },
]);

const noRecipes = new Map();

function purchase(item) {
  return {
    [getPurchaseKey(WEEK_START, item.key)]: {
      totals: item.totals,
      quantity: item.quantity,
      purchasedAt: '2026-11-05T10:00:00.000Z',
    },
  };
}

describe('buildGroceryItems', () => {
  it('consolidates the same ingredient across meals and records each source', () => {
    const items = buildGroceryItems(
      [
        meal('a', TODAY, 'Lunch', [{ name: 'Rice', quantity: '1 cup' }]),
        meal('b', TODAY, 'Dinner', [{ name: ' rice ', quantity: '1/2 cup' }]),
      ],
      noRecipes
    );

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe('1 1/2 cups');
    expect(items[0].sources.map((source) => source.mealId)).toEqual(['a', 'b']);
  });

  it('lists mismatched units side by side', () => {
    const items = buildGroceryItems(
      [
        meal('a', TODAY, 'Lunch', [{ name: 'Garlic', quantity: '2 cloves' }]),
        meal('b', TODAY, 'Dinner', [{ name: 'Garlic', quantity: '1 tbsp' }]),
      ],
      noRecipes
    );

    expect(items[0].quantity).toBe('2 cloves + 1 tbsp');
  });

  it('reads ingredients live from a linked recipe', () => {
    const items = buildGroceryItems(
      [meal('a', TODAY, 'Lunch', [{ name: 'Ignored', quantity: '1' }], { recipeId: 'r1' })],
      recipesById
    );

    expect(items.map((item) => `${item.name}: ${item.quantity}`)).toEqual([
      'Garlic: 2 cloves',
      'Rice: 1 cup',
    ]);
  });

  it('falls back to the meal ingredients when the recipe no longer exists', () => {
    const items = buildGroceryItems(
      [meal('a', TODAY, 'Lunch', [{ name: 'Eggs', quantity: '2' }], { recipeId: 'gone' })],
      recipesById
    );

    expect(items.map((item) => item.name)).toEqual(['Eggs']);
  });

  it('skips ingredients with blank names', () => {
    const items = buildGroceryItems(
      [meal('a', TODAY, 'Lunch', [{ name: '  ', quantity: '1' }])],
      noRecipes
    );

    expect(items).toEqual([]);
  });
});

describe('getWeeklyGroceries', () => {
  const lunch = meal('a', TODAY, 'Lunch', [{ name: 'Rice', quantity: '1 cup' }]);
  const dinner = meal('b', TODAY, 'Dinner', [
    { name: 'Rice', quantity: '1 cup' },
    { name: 'Garlic', quantity: '2 cloves' },
  ]);

  it('includes only meals from the Monday-Sunday week containing the date', () => {
    const weekly = getWeeklyGroceries(
      [
        meal('sun-before', '2026-11-01', 'Lunch', [{ name: 'Old', quantity: '1' }]),
        meal('mon', '2026-11-02', 'Lunch', [{ name: 'Mon', quantity: '1' }]),
        meal('sun', '2026-11-08', 'Lunch', [{ name: 'Sun', quantity: '1' }]),
        meal('mon-after', '2026-11-09', 'Lunch', [{ name: 'Next', quantity: '1' }]),
      ],
      noRecipes,
      {},
      TODAY
    );

    expect(weekly.weekStart).toBe('2026-11-02');
    expect(weekly.weekEnd).toBe('2026-11-08');
    expect(weekly.items.map((item) => item.name)).toEqual(['Mon', 'Sun']);
  });

  it('keeps an ingredient that another meal still needs when one meal is removed', () => {
    const before = getWeeklyGroceries([lunch, dinner], noRecipes, {}, TODAY);
    expect(before.items.map((item) => `${item.name}: ${item.quantity}`)).toEqual([
      'Garlic: 2 cloves',
      'Rice: 2 cups',
    ]);

    const afterRemovingDinner = getWeeklyGroceries([lunch], noRecipes, {}, TODAY);
    expect(afterRemovingDinner.items.map((item) => `${item.name}: ${item.quantity}`)).toEqual([
      'Rice: 1 cup',
    ]);

    const afterRemovingAll = getWeeklyGroceries([], noRecipes, {}, TODAY);
    expect(afterRemovingAll.items).toEqual([]);
    expect(afterRemovingAll.total).toBe(0);
  });

  it('counts purchased and remaining items', () => {
    const before = getWeeklyGroceries([lunch, dinner], noRecipes, {}, TODAY);
    const rice = before.items.find((item) => item.key === 'rice');

    const weekly = getWeeklyGroceries([lunch, dinner], noRecipes, purchase(rice), TODAY);

    expect(weekly.items.find((item) => item.key === 'rice').status).toBe('purchased');
    expect(weekly.total).toBe(2);
    expect(weekly.purchasedCount).toBe(1);
    expect(weekly.remaining).toBe(1);
  });

  it('marks a purchased item as "needs-more" when a new meal raises the requirement', () => {
    const lunchOnly = getWeeklyGroceries([lunch], noRecipes, {}, TODAY);
    const purchases = purchase(lunchOnly.items[0]); // bought 1 cup of rice

    const withDinner = getWeeklyGroceries([lunch, dinner], noRecipes, purchases, TODAY);
    const rice = withDinner.items.find((item) => item.key === 'rice');
    const todayPrep = getTodayPrep([lunch, dinner], noRecipes, withDinner, TODAY);

    expect(rice.status).toBe('needs-more');
    expect(rice.quantity).toBe('2 cups');
    expect(withDinner.purchasedCount).toBe(0);
    expect(todayPrep.groceries.find((item) => item.key === 'rice').weeklyItem.status).toBe('needs-more');
  });

  it('marks a purchased item as "needs-more" when a new unit is required', () => {
    const lunchOnly = getWeeklyGroceries([lunch], noRecipes, {}, TODAY);
    const purchases = purchase(lunchOnly.items[0]);
    const snack = meal('c', TODAY, 'Breakfast', [{ name: 'Rice', quantity: '200 g' }]);

    const weekly = getWeeklyGroceries([lunch, snack], noRecipes, purchases, TODAY);

    expect(weekly.items[0].status).toBe('needs-more');
  });

  it('ignores purchases recorded for a different week', () => {
    const lunchOnly = getWeeklyGroceries([lunch], noRecipes, {}, TODAY);
    const rice = lunchOnly.items[0];
    const lastWeek = {
      [getPurchaseKey('2026-10-26', rice.key)]: {
        totals: rice.totals,
        quantity: rice.quantity,
        purchasedAt: '2026-10-28T10:00:00.000Z',
      },
    };

    const weekly = getWeeklyGroceries([lunch], noRecipes, lastWeek, TODAY);

    expect(weekly.items[0].status).toBe('to-buy');
  });
});

describe('getTodayPrep', () => {
  const tomorrow = meal('t', '2026-11-06', 'Lunch', [{ name: 'Rice', quantity: '5 cups' }]);
  const breakfast = meal('a', TODAY, 'Breakfast', [{ name: 'Eggs', quantity: '2' }]);
  const dinner = meal('b', TODAY, 'Dinner', [
    { name: 'Eggs', quantity: '1' },
    { name: 'Rice', quantity: '1 cup' },
  ]);
  const meals = [tomorrow, breakfast, dinner];

  it("groups today's meals by category and combines today's quantities only", () => {
    const weekly = getWeeklyGroceries(meals, noRecipes, {}, TODAY);
    const prep = getTodayPrep(meals, noRecipes, weekly, TODAY);

    expect(prep.mealCount).toBe(2);
    expect(prep.mealsByCategory.Breakfast.map((m) => m.id)).toEqual(['a']);
    expect(prep.mealsByCategory.Lunch).toEqual([]);
    expect(prep.mealsByCategory.Dinner.map((m) => m.id)).toEqual(['b']);

    const rice = prep.groceries.find((item) => item.key === 'rice');
    expect(rice.quantity).toBe('1 cup');
    expect(rice.weeklyItem.quantity).toBe('6 cups');
    expect(prep.groceries.find((item) => item.key === 'eggs').quantity).toBe('3');
  });

  it('groups Snack meals alongside the other meal categories', () => {
    const snack = meal('snack-1', TODAY, 'Snack', [
      { name: 'Greek yogurt', quantity: '1 cup' },
    ]);
    const weekly = getWeeklyGroceries([snack], noRecipes, {}, TODAY);
    const prep = getTodayPrep([snack], noRecipes, weekly, TODAY);

    expect(prep.mealsByCategory.Snack.map((item) => item.id)).toEqual(['snack-1']);
  });

  it('hides items already purchased for the week', () => {
    const before = getWeeklyGroceries(meals, noRecipes, {}, TODAY);
    const eggs = before.items.find((item) => item.key === 'eggs');
    const weekly = getWeeklyGroceries(meals, noRecipes, purchase(eggs), TODAY);

    const prep = getTodayPrep(meals, noRecipes, weekly, TODAY);

    expect(prep.groceries.map((item) => item.key)).toEqual(['rice']);
    expect(prep.ingredientCount).toBe(2);
  });

  it('is empty when nothing is planned for today', () => {
    const weekly = getWeeklyGroceries([tomorrow], noRecipes, {}, TODAY);
    const prep = getTodayPrep([tomorrow], noRecipes, weekly, TODAY);

    expect(prep.mealCount).toBe(0);
    expect(prep.groceries).toEqual([]);
  });
});

describe('getWeeklyGroceries with a first-day-of-week preference', () => {
  const lunch = meal('a', TODAY, 'Lunch', [{ name: 'Rice', quantity: '1 cup' }]);
  const meals = [
    meal('sun-before', '2026-11-01', 'Lunch', [{ name: 'Old', quantity: '1' }]),
    lunch,
    meal('sun', '2026-11-08', 'Lunch', [{ name: 'Sun', quantity: '1' }]),
  ];

  it('uses the Sunday-Saturday week when the week starts on Sunday', () => {
    const weekly = getWeeklyGroceries(meals, noRecipes, {}, TODAY, 'sunday');

    expect(weekly.weekStart).toBe('2026-11-01');
    expect(weekly.weekEnd).toBe('2026-11-07');
    expect(weekly.items.map((item) => item.name)).toEqual(['Old', 'Rice']);
  });

  it('stores purchases under the same Monday for either first day', () => {
    expect(getWeeklyGroceries(meals, noRecipes, {}, TODAY, 'sunday').purchaseWeekKey).toBe(WEEK_START);
    expect(getWeeklyGroceries(meals, noRecipes, {}, TODAY, 'monday').purchaseWeekKey).toBe(WEEK_START);
  });

  it('keeps checkmarks when the first day of the week changes', () => {
    const mondayWeek = getWeeklyGroceries([lunch], noRecipes, {}, TODAY, 'monday');
    const purchases = purchase(mondayWeek.items[0]); // ticked while weeks started on Monday

    const sundayWeek = getWeeklyGroceries([lunch], noRecipes, purchases, TODAY, 'sunday');
    expect(sundayWeek.items[0].status).toBe('purchased');

    const backToMonday = getWeeklyGroceries([lunch], noRecipes, purchases, TODAY, 'monday');
    expect(backToMonday.items[0].status).toBe('purchased');
  });
});

describe('groupGroceryItemsByCategory', () => {
  const items = [
    { key: 'broccoli', name: 'Broccoli', category: 'Produce', status: 'to-buy' },
    { key: 'chicken breasts', name: 'Chicken breasts', category: 'Meat & Seafood', status: 'purchased' },
    { key: 'garlic', name: 'Garlic', category: 'Produce', status: 'purchased' },
    { key: 'rice', name: 'Rice', category: 'Pantry', status: 'to-buy' },
  ];

  it('returns groups in aisle order, not the order the items arrived in', () => {
    expect(groupGroceryItemsByCategory(items).map((group) => group.category)).toEqual([
      'Produce',
      'Meat & Seafood',
      'Pantry',
    ]);
  });

  it('omits categories that have no items', () => {
    const categories = groupGroceryItemsByCategory(items).map((group) => group.category);

    expect(categories).not.toContain('Dairy & Eggs');
    expect(categories).not.toContain('Other');
  });

  it('counts purchased items per group', () => {
    const [produce] = groupGroceryItemsByCategory(items);

    expect(produce.total).toBe(2);
    expect(produce.purchasedCount).toBe(1);
  });

  it('keeps every item exactly once and preserves their order within a group', () => {
    const groups = groupGroceryItemsByCategory(items);
    const grouped = groups.flatMap((group) => group.items);

    expect(grouped).toHaveLength(items.length);
    expect(groups[0].items.map((item) => item.name)).toEqual(['Broccoli', 'Garlic']);
  });

  it('files an unknown or missing category under Other', () => {
    const groups = groupGroceryItemsByCategory([
      { key: 'x', name: 'X', category: 'Not A Real Aisle', status: 'to-buy' },
      { key: 'y', name: 'Y', status: 'to-buy' },
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].category).toBe('Other');
    expect(groups[0].total).toBe(2);
  });

  it('returns no groups for an empty list', () => {
    expect(groupGroceryItemsByCategory([])).toEqual([]);
  });
});

describe('getWeeklyGroceries category grouping', () => {
  it('categorizes each derived item and exposes ready-made groups', () => {
    const meals = [
      meal('a', TODAY, 'Dinner', [
        { name: 'Chicken breasts', quantity: '2' },
        { name: 'Broccoli', quantity: '1 cup' },
        { name: 'Rice', quantity: '1 cup' },
      ]),
    ];
    const weekly = getWeeklyGroceries(meals, noRecipes, {}, TODAY);

    expect(weekly.items.map((item) => item.category)).toEqual([
      'Produce', // Broccoli
      'Meat & Seafood', // Chicken breasts
      'Pantry', // Rice
    ]);
    expect(weekly.groups.map((group) => group.category)).toEqual([
      'Produce',
      'Meat & Seafood',
      'Pantry',
    ]);
    expect(weekly.groups.every((group) => group.total === 1)).toBe(true);
  });

  it('groups hold the same items the flat list does', () => {
    const meals = [meal('a', TODAY, 'Lunch', [{ name: 'Milk', quantity: '1 cup' }])];
    const weekly = getWeeklyGroceries(meals, noRecipes, {}, TODAY);

    expect(weekly.groups.flatMap((group) => group.items)).toEqual(weekly.items);
  });
});

describe('custom grocery items', () => {
  const lunch = meal('a', TODAY, 'Lunch', [{ name: 'Rice', quantity: '1 cup' }]);
  const custom = [
    { id: 'c1', name: 'Paper towels', quantity: '2', createdAt: '2026-11-01T00:00:00.000Z' },
    { id: 'c2', name: 'Rice', quantity: '1 bag', createdAt: '2026-11-01T00:00:00.000Z' },
  ];

  it('adds custom items to every week without merging them into meal items', () => {
    const weekly = getWeeklyGroceries([lunch], noRecipes, {}, TODAY, 'monday', custom);

    expect(weekly.total).toBe(3);
    const rice = weekly.items.filter((item) => item.name === 'Rice');
    expect(rice).toHaveLength(2);
    expect(rice.find((item) => item.isCustom).sources).toEqual([]);

    const nextWeek = getWeeklyGroceries([], noRecipes, {}, '2026-11-12', 'monday', custom);
    expect(nextWeek.items.map((item) => item.name)).toEqual(['Paper towels', 'Rice']);
  });

  it('tracks custom item purchases per week', () => {
    const before = getWeeklyGroceries([], noRecipes, {}, TODAY, 'monday', custom);
    const towels = before.items.find((item) => item.customId === 'c1');
    const weekly = getWeeklyGroceries([], noRecipes, purchase(towels), TODAY, 'monday', custom);

    expect(weekly.items.find((item) => item.customId === 'c1').status).toBe('purchased');
    expect(weekly.purchasedCount).toBe(1);

    const nextWeek = getWeeklyGroceries([], noRecipes, purchase(towels), '2026-11-12', 'monday', custom);
    expect(nextWeek.purchasedCount).toBe(0);
  });

  it("lists unpurchased custom items in today's prep", () => {
    const weekly = getWeeklyGroceries([lunch], noRecipes, {}, TODAY, 'monday', custom);
    const prep = getTodayPrep([lunch], noRecipes, weekly, TODAY);

    expect(prep.groceries.filter((item) => item.isCustom).map((item) => item.name)).toEqual([
      'Paper towels',
      'Rice',
    ]);
  });
});

describe('pruneFinishedCustomItems', () => {
  const NEXT_WEEK = '2026-11-09';
  const items = [
    { id: 'c1', name: 'Paper towels', quantity: '2', createdAt: '2026-11-01T00:00:00.000Z' },
    { id: 'c2', name: 'Soap', quantity: '', createdAt: '2026-11-01T00:00:00.000Z' },
  ];

  function purchasedThisWeek(customItems) {
    const weekly = getWeeklyGroceries([], noRecipes, {}, TODAY, 'monday', customItems);
    return weekly.items.find((item) => item.customId === 'c1');
  }

  it('keeps everything during the week the item was purchased', () => {
    const purchases = purchase(purchasedThisWeek(items));
    const result = pruneFinishedCustomItems(items, purchases, WEEK_START);
    expect(result.customItems).toBe(items);
    expect(result.purchases).toBe(purchases);
  });

  it('removes purchased items and their checkmarks once the week has ended', () => {
    const purchases = purchase(purchasedThisWeek(items));
    const result = pruneFinishedCustomItems(items, purchases, NEXT_WEEK);
    expect(result.customItems.map((item) => item.id)).toEqual(['c2']);
    expect(result.purchases).toEqual({});
  });

  it('carries over an item whose quantity was raised after it was purchased', () => {
    const purchases = purchase(purchasedThisWeek(items));
    const edited = items.map((item) => (item.id === 'c1' ? { ...item, quantity: '5' } : item));
    const result = pruneFinishedCustomItems(edited, purchases, NEXT_WEEK);
    expect(result.customItems).toBe(edited);
  });
});

describe('recipe meal servings', () => {
  it('scales grocery quantities to the servings chosen for a recipe meal', () => {
    const recipes = indexRecipes([
      {
        id: 'r2',
        title: 'Rice bowl',
        servings: 2,
        ingredients: [{ name: 'Rice', amount: '1 cup' }],
        steps: [],
      },
    ]);
    const meals = [meal('a', TODAY, 'Lunch', [], { recipeId: 'r2', servings: 6 })];
    const weekly = getWeeklyGroceries(meals, recipes, {}, TODAY);
    expect(weekly.items[0].quantity).toBe('3 cups');
  });
});
