// Pure selectors that derive grocery data from planned meals and recipes.
// Shared by the Dashboard now and intended for the Grocery List page.

import { getPurchaseKey } from '../services/groceryStorage.js';
import { MEAL_CATEGORIES } from '../constants/mealCategories.js';
import { fromDateKey, getWeekDateKeys } from '../utils/dates.js';
import {
  GROCERY_CATEGORIES,
  getIngredientCategory,
} from '../utils/ingredientCategories.js';
import {
  isRequirementCovered,
  normalizeIngredientName,
  summarizeQuantities,
} from '../utils/ingredientQuantities.js';

export { MEAL_CATEGORIES };

export function indexRecipes(recipes) {
  return new Map(recipes.map((recipe) => [recipe.id, recipe]));
}

/**
 * A meal linked to a recipe (optional `recipeId`, not yet part of the Meal
 * Planner contract) reads ingredients live from that recipe. Otherwise the
 * meal's own ingredients are used.
 */
export function getMealIngredients(meal, recipesById) {
  const recipe = meal.recipeId ? recipesById.get(meal.recipeId) : null;
  if (recipe) {
    return recipe.ingredients.map((ingredient) => ({
      name: ingredient.name,
      quantity: ingredient.quantity ?? ingredient.amount ?? '',
    }));
  }
  return Array.isArray(meal.ingredients) ? meal.ingredients : [];
}

/** Consolidates the ingredients of the given meals into one item per ingredient. */
export function buildGroceryItems(meals, recipesById) {
  const grouped = new Map();

  meals.forEach((meal) => {
    getMealIngredients(meal, recipesById).forEach((ingredient) => {
      const name = typeof ingredient.name === 'string' ? ingredient.name.trim() : '';
      if (!name) return;

      const key = normalizeIngredientName(name);
      if (!grouped.has(key)) {
        grouped.set(key, { key, name, quantities: [], sources: new Map() });
      }

      const entry = grouped.get(key);
      entry.quantities.push(ingredient.quantity ?? '');
      if (!entry.sources.has(meal.id)) {
        entry.sources.set(meal.id, {
          mealId: meal.id,
          mealName: meal.name,
          date: meal.date,
          category: meal.category,
          recipeId: meal.recipeId ?? null,
        });
      }
    });
  });

  return [...grouped.values()]
    .map(({ key, name, quantities, sources }) => {
      const { display, totals } = summarizeQuantities(quantities);
      return {
        key,
        name,
        quantity: display,
        totals,
        category: getIngredientCategory(name),
        sources: [...sources.values()],
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Groups grocery items into aisle categories for display, in
 * `GROCERY_CATEGORIES` order. Categories with no items are omitted, so the
 * page never renders an empty section, and each group carries its own
 * purchased/total counts for its heading.
 *
 * Items keep the alphabetical order `buildGroceryItems` gave them.
 */
export function groupGroceryItemsByCategory(items) {
  const byCategory = new Map();

  items.forEach((item) => {
    const category = GROCERY_CATEGORIES.includes(item.category)
      ? item.category
      : GROCERY_CATEGORIES[GROCERY_CATEGORIES.length - 1];
    if (!byCategory.has(category)) byCategory.set(category, []);
    byCategory.get(category).push(item);
  });

  return GROCERY_CATEGORIES.filter((category) => byCategory.has(category)).map(
    (category) => {
      const categoryItems = byCategory.get(category);
      return {
        category,
        items: categoryItems,
        total: categoryItems.length,
        purchasedCount: categoryItems.filter((item) => item.status === 'purchased').length,
      };
    }
  );
}

function getPurchaseStatus(item, record) {
  if (!record) return 'to-buy';
  return isRequirementCovered(item.totals, record.totals) ? 'purchased' : 'needs-more';
}

/**
 * Purchases are stored under the Monday of their week. Both a Sunday-start and
 * a Monday-start week contain that same Monday, so checkmarks survive a change
 * of the first-day-of-week preference (and match records saved before it).
 */
export function getPurchaseWeekKey(weekDates) {
  return weekDates.find((dateKey) => fromDateKey(dateKey).getDay() === 1);
}

/** Grocery items and progress for the week containing `dateKey`. */
export function getWeeklyGroceries(meals, recipesById, purchases, dateKey, firstDay) {
  const weekDates = getWeekDateKeys(dateKey, firstDay);
  const weekStart = weekDates[0];
  const purchaseWeekKey = getPurchaseWeekKey(weekDates);
  const weekDateSet = new Set(weekDates);
  const weekMeals = meals.filter((meal) => weekDateSet.has(meal.date));

  const items = buildGroceryItems(weekMeals, recipesById).map((item) => {
    const status = getPurchaseStatus(item, purchases[getPurchaseKey(purchaseWeekKey, item.key)]);
    return { ...item, status };
  });
  const purchasedCount = items.filter((item) => item.status === 'purchased').length;

  return {
    weekStart,
    purchaseWeekKey,
    weekEnd: weekDates[6],
    weekMeals,
    items,
    groups: groupGroceryItemsByCategory(items),
    total: items.length,
    purchasedCount,
    remaining: items.length - purchasedCount,
  };
}

/**
 * Today's meals grouped by category, plus the ingredients today's meals need
 * that are not yet purchased. Each grocery entry shows today's combined
 * quantity and carries its weekly item, whose purchase status it shares.
 */
export function getTodayPrep(meals, recipesById, weekly, dateKey) {
  const todayMeals = meals.filter((meal) => meal.date === dateKey);
  const mealsByCategory = Object.fromEntries(
    MEAL_CATEGORIES.map((category) => [
      category,
      todayMeals.filter((meal) => meal.category === category),
    ])
  );

  const weeklyByKey = new Map(weekly.items.map((item) => [item.key, item]));
  const todayItems = buildGroceryItems(todayMeals, recipesById);
  const groceries = todayItems
    .map((item) => ({ ...item, weeklyItem: weeklyByKey.get(item.key) }))
    .filter((item) => item.weeklyItem && item.weeklyItem.status !== 'purchased');

  return {
    mealCount: todayMeals.length,
    mealsByCategory,
    ingredientCount: todayItems.length,
    groceries,
  };
}
