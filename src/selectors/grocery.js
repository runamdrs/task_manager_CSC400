// Pure selectors that derive grocery data from planned meals and recipes.
// App.jsx computes the weekly list once (getWeeklyGroceries) and passes it to
// both the Grocery List page and the Dashboard, which adds getTodayPrep on top.
// Nothing here reads or writes localStorage; purchase records and custom items
// are passed in from App state.
//
// Grocery item shape: { key, name, quantity (display text), totals (see
// summarizeQuantities), category, sources: [{ mealId, mealName, date,
// category, recipeId }] }, plus `status` once purchases are applied and
// `isCustom`/`customId` for user-added items.

import { getCustomItemKey, getPurchaseKey } from '../services/groceryStorage.js';
import { MEAL_CATEGORIES } from '../constants/mealCategories.js';
import { fromDateKey, getWeekDateKeys } from '../utils/dates.js';
import { getRecipeIngredients } from '../utils/recipeMeal.js';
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

/** Map of recipe id -> recipe, for fast lookups by `meal.recipeId`. */
export function indexRecipes(recipes) {
  return new Map(recipes.map((recipe) => [recipe.id, recipe]));
}

/**
 * A meal linked to a recipe (optional `recipeId`) reads ingredients live from
 * that recipe, scaled to the meal's chosen servings, so later edits to the
 * recipe show up on the list. Otherwise the meal's own ingredients are used,
 * including when the linked recipe no longer exists.
 */
export function getMealIngredients(meal, recipesById) {
  const recipe = meal.recipeId ? recipesById.get(meal.recipeId) : null;
  if (recipe) {
    return getRecipeIngredients(recipe, meal.servings ?? recipe.servings);
  }
  return Array.isArray(meal.ingredients) ? meal.ingredients : [];
}

/**
 * Consolidates the ingredients of the given meals into one item per ingredient
 * (matched by normalized name), sorted by name. `sources` lists each meal that
 * needs the ingredient once, even if the meal lists it twice.
 */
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
 * Turns user-added items into grocery items. They are never merged with
 * meal-derived items of the same name, so editing or deleting one cannot
 * affect what a planned meal needs.
 */
export function buildCustomGroceryItems(customItems) {
  return customItems.map((customItem) => {
    const name = customItem.name.trim();
    const { display, totals } = summarizeQuantities([customItem.quantity ?? '']);
    return {
      key: getCustomItemKey(customItem.id),
      customId: customItem.id,
      isCustom: true,
      name,
      quantity: display,
      totals,
      category: getIngredientCategory(name),
      sources: [],
    };
  });
}

/**
 * Custom items that were fully purchased in a week that has now ended are
 * done, so they come off the list along with their checkmarks. Items still
 * unpurchased (or only partly covered after an edit) carry over.
 *
 * Purchase keys look like `<Monday YYYY-MM-DD>|custom:<id>`, so an earlier
 * week compares as a smaller string than `currentWeekKey`.
 *
 * Returns the inputs unchanged (same references) when nothing is finished.
 */
export function pruneFinishedCustomItems(customItems, purchases, currentWeekKey) {
  const finishedIds = new Set();
  const finishedKeys = new Set();

  buildCustomGroceryItems(customItems).forEach((item) => {
    const suffix = `|${item.key}`;
    const pastKeys = Object.keys(purchases).filter(
      (key) => key.endsWith(suffix) && key.slice(0, -suffix.length) < currentWeekKey
    );
    if (pastKeys.some((key) => isRequirementCovered(item.totals, purchases[key].totals))) {
      finishedIds.add(item.customId);
      pastKeys.forEach((key) => finishedKeys.add(key));
    }
  });

  if (finishedIds.size === 0) return { customItems, purchases };
  return {
    customItems: customItems.filter((item) => !finishedIds.has(item.id)),
    purchases: Object.fromEntries(
      Object.entries(purchases).filter(([key]) => !finishedKeys.has(key))
    ),
  };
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

// 'to-buy': never checked this week. 'purchased': the saved purchase covers
// what is needed now. 'needs-more': checked, but meals added since then need
// more than was bought.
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

/**
 * Grocery items and progress for the week containing `dateKey`. `weekStart`
 * follows the first-day preference (for display); `purchaseWeekKey` is always
 * the Monday and is what purchase records are keyed by.
 */
export function getWeeklyGroceries(
  meals,
  recipesById,
  purchases,
  dateKey,
  firstDay,
  customItems = []
) {
  const weekDates = getWeekDateKeys(dateKey, firstDay);
  const weekStart = weekDates[0];
  const purchaseWeekKey = getPurchaseWeekKey(weekDates);
  const weekDateSet = new Set(weekDates);
  const weekMeals = meals.filter((meal) => weekDateSet.has(meal.date));

  // Custom items appear every week; their checkmarks are per week like the rest.
  const items = [
    ...buildGroceryItems(weekMeals, recipesById),
    ...buildCustomGroceryItems(customItems),
  ]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => {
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
  // User-added items aren't tied to a day, so every unpurchased one shows today.
  const customGroceries = weekly.items
    .filter((item) => item.isCustom && item.status !== 'purchased')
    .map((item) => ({ ...item, weeklyItem: item }));

  return {
    mealCount: todayMeals.length,
    mealsByCategory,
    ingredientCount: todayItems.length,
    groceries: [...groceries, ...customGroceries],
  };
}
