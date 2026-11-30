// Loads and saves recipes the user creates. Built-in recipes live in
// src/data/recipes.js and are never stored; App.jsx combines both lists.
//
// Stored as one JSON array under USER_RECIPES_STORAGE_KEY, using the same
// recipe shape as src/data/recipes.js (see the comment there). Bad data makes
// load and save THROW; App.jsx shows the error and blocks new saves so the
// stored recipes are not overwritten.
import { MEAL_CATEGORIES } from '../constants/mealCategories.js';

export const USER_RECIPES_STORAGE_KEY = 'smartprep-user-recipes';
// The only tags the recipe form offers and the only ones accepted on load.
export const RECIPE_TAGS = ['Vegetarian', 'Vegan', 'High Protein', 'Gluten-Free'];

const INVALID_RECIPE_DATA =
  'Saved recipe data could not be read because its format is invalid.';

function isValidRecipe(recipe) {
  return (
    recipe !== null &&
    typeof recipe === 'object' &&
    typeof recipe.id === 'string' &&
    recipe.id.trim() !== '' &&
    typeof recipe.title === 'string' &&
    recipe.title.trim() !== '' &&
    typeof recipe.description === 'string' &&
    typeof recipe.imageUrl === 'string' &&
    // User recipes must use an uploaded image (a data URL from readImageFile);
    // only the built-in recipes point at external image URLs.
    recipe.imageUrl.startsWith('data:image/') &&
    Array.isArray(recipe.tags) &&
    recipe.tags.every((tag) => RECIPE_TAGS.includes(tag)) &&
    MEAL_CATEGORIES.includes(recipe.mealType) &&
    Number.isInteger(recipe.prepMinutes) &&
    recipe.prepMinutes >= 0 &&
    Number.isInteger(recipe.cookMinutes) &&
    recipe.cookMinutes >= 0 &&
    Number.isInteger(recipe.servings) &&
    recipe.servings > 0 &&
    (recipe.caloriesPerServing === undefined ||
      recipe.caloriesPerServing === null ||
      (Number.isFinite(recipe.caloriesPerServing) && recipe.caloriesPerServing >= 0)) &&
    Array.isArray(recipe.ingredients) &&
    recipe.ingredients.length > 0 &&
    recipe.ingredients.every(
      (ingredient) =>
        ingredient !== null &&
        typeof ingredient === 'object' &&
        typeof ingredient.name === 'string' &&
        ingredient.name.trim() !== '' &&
        typeof ingredient.amount === 'string' &&
        ingredient.amount.trim() !== ''
    ) &&
    Array.isArray(recipe.steps) &&
    recipe.steps.length > 0 &&
    recipe.steps.every((step) => typeof step === 'string' && step.trim() !== '')
  );
}

function validateRecipes(recipes) {
  if (!Array.isArray(recipes) || !recipes.every(isValidRecipe)) {
    throw new Error(INVALID_RECIPE_DATA);
  }

  const ids = recipes.map((recipe) => recipe.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error(INVALID_RECIPE_DATA);
  }
}

export function loadUserRecipes() {
  const stored = localStorage.getItem(USER_RECIPES_STORAGE_KEY);
  if (stored === null) return [];

  let recipes;
  try {
    recipes = JSON.parse(stored);
  } catch {
    throw new Error(INVALID_RECIPE_DATA);
  }

  validateRecipes(recipes);
  return recipes;
}

export function saveUserRecipes(recipes) {
  validateRecipes(recipes);
  localStorage.setItem(USER_RECIPES_STORAGE_KEY, JSON.stringify(recipes));
}
