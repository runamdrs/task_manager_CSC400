// Loads and saves the Meal Planner's planned meals in localStorage.
//
// Stored as one JSON array under MEALS_STORAGE_KEY. Each meal looks like:
//   { id, name, date: 'YYYY-MM-DD', category: one of MEAL_CATEGORIES,
//     ingredients: [{ name, quantity }], preparationTime (minutes),
//     image ('' or a URL/data URL), recipeId?, servings?, caloriesPerServing? }
// The optional fields may be missing or null (meals saved before they existed).
//
// Unlike grocery and preference storage, bad data makes load THROW instead of
// being dropped quietly, so App.jsx can show an error rather than a planner
// that looks empty.
import { MEAL_CATEGORIES } from '../constants/mealCategories.js';

export const MEALS_STORAGE_KEY = 'smartprep-meal-planner-meals';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Format check plus a round trip through Date, which rejects impossible dates
// such as '2025-02-30' (Date would roll them over to March). UTC avoids any
// local time-zone shift.
function isValidDate(date) {
  if (typeof date !== 'string' || !DATE_PATTERN.test(date)) return false;
  const [year, month, day] = date.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function isValidMeal(meal) {
  return Boolean(
    meal &&
    typeof meal.id === 'string' &&
    meal.id &&
    typeof meal.name === 'string' &&
    meal.name.trim() &&
    (meal.recipeId === undefined || meal.recipeId === null || typeof meal.recipeId === 'string') &&
    isValidDate(meal.date) &&
    MEAL_CATEGORIES.includes(meal.category) &&
    Array.isArray(meal.ingredients) &&
    meal.ingredients.every((ingredient) =>
      ingredient &&
      typeof ingredient.name === 'string' &&
      typeof ingredient.quantity === 'string'
    ) &&
    typeof meal.preparationTime === 'number' &&
    Number.isFinite(meal.preparationTime) &&
    meal.preparationTime >= 0 &&
    (meal.image === '' || typeof meal.image === 'string') &&
    (meal.servings === undefined ||
      meal.servings === null ||
      (Number.isInteger(meal.servings) && meal.servings > 0)) &&
    (meal.caloriesPerServing === undefined ||
      meal.caloriesPerServing === null ||
      (Number.isFinite(meal.caloriesPerServing) && meal.caloriesPerServing >= 0))
  );
}

export function loadPlannedMeals() {
  const stored = localStorage.getItem(MEALS_STORAGE_KEY);
  if (stored === null) return [];

  let meals;
  try {
    meals = JSON.parse(stored);
  } catch (error) {
    throw new Error(`Meal data is not valid JSON (${error.message}).`);
  }

  if (!Array.isArray(meals) || !meals.every(isValidMeal)) {
    throw new Error('Saved meal data has an unexpected format.');
  }

  // The planner allows one meal per day and category ("slot"), so duplicate
  // slots or ids mean the saved data is corrupt.
  const ids = new Set();
  const occupiedSlots = new Set();
  for (const meal of meals) {
    const slot = `${meal.date}:${meal.category}`;
    if (ids.has(meal.id) || occupiedSlots.has(slot)) {
      throw new Error('Saved meal data contains duplicate meals or occupied slots.');
    }
    ids.add(meal.id);
    occupiedSlots.add(slot);
  }

  return meals;
}

// Validates before writing so a bug elsewhere cannot store malformed meals.
// (Slot uniqueness is enforced by the planner UI, not re-checked here.)
export function savePlannedMeals(meals) {
  if (!Array.isArray(meals) || !meals.every(isValidMeal)) {
    throw new Error('Meal data could not be saved because its format is invalid.');
  }
  localStorage.setItem(MEALS_STORAGE_KEY, JSON.stringify(meals));
}
