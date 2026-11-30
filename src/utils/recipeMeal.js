// Converts a recipe into a planned-meal object (used by the meal form). The
// meal keeps its own scaled copy of the ingredients so the form can show and
// edit them; the grocery list still reads recipe-linked meals' ingredients
// live from the recipe (see selectors/grocery.js).
import { scaleQuantityText } from './quantityParser.js';

/** Calories for one serving, or null when the recipe doesn't list them. */
export function getCaloriesPerServing(recipe) {
  const calories = recipe?.caloriesPerServing;
  return Number.isFinite(calories) && calories >= 0 ? calories : null;
}

/**
 * The recipe's ingredients as meal ingredients (`{ name, quantity }`), with
 * leading amounts scaled from the recipe's own serving count to `servings`.
 */
export function getRecipeIngredients(recipe, servings = recipe.servings) {
  // Fall back to no scaling if either serving count is missing or invalid.
  const factor = recipe.servings > 0 && servings > 0 ? servings / recipe.servings : 1;
  return recipe.ingredients.map((ingredient) => ({
    name: ingredient.name,
    // Recipes may use `quantity` or the older `amount` field.
    quantity: scaleQuantityText(ingredient.quantity ?? ingredient.amount ?? '', factor),
  }));
}

/**
 * Builds a planned meal from `recipe`. `id` is left off for new meals (App
 * assigns one on save). Optional fields are only included when valid.
 */
export function createMealFromRecipe(recipe, date, category, id, servings = recipe.servings) {
  return {
    ...(id ? { id } : {}),
    recipeId: recipe.id,
    name: recipe.title,
    date,
    category,
    ingredients: getRecipeIngredients(recipe, servings),
    preparationTime: recipe.prepMinutes + recipe.cookMinutes,
    image: recipe.imageUrl ?? '',
    ...(Number.isInteger(servings) && servings > 0 ? { servings } : {}),
    ...(getCaloriesPerServing(recipe) != null
      ? { caloriesPerServing: getCaloriesPerServing(recipe) }
      : {}),
  };
}
