// Recipes page: searchable/filterable grid of built-in + user-created recipes.
// It swaps itself for RecipeDetail when a recipe is selected and opens
// RecipeFormModal to add one. Saving and "add to plan" are handled by App.
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '../i18n/useTranslation.js';
import { MEAL_CATEGORIES } from '../constants/mealCategories.js';
import RecipeCard from './RecipeCard.jsx';
import RecipeDetail from './RecipeDetail.jsx';
import SelectMenu from './SelectMenu.jsx';
import RecipeFormModal from './RecipeFormModal.jsx';

// Prep-time filter options -> test on recipe.prepMinutes. `null` means no filter.
// Keys must match the <option> values in the Prep time select below.
const PREP_LIMITS = {
  all: null,
  under15: (minutes) => minutes < 15,
  '15-30': (minutes) => minutes >= 15 && minutes <= 30,
  over30: (minutes) => minutes > 30,
};

/** Applies the filter bar (meal type, prep time, dietary tag, text search) and the chosen sort. */
function filterAndSortRecipes(recipes, filters) {
  const query = filters.search.trim().toLowerCase();
  const prepFilter = PREP_LIMITS[filters.prepTime];

  let results = recipes.filter((recipe) => {
    if (filters.mealType !== 'all' && recipe.mealType !== filters.mealType) {
      return false;
    }

    if (prepFilter && !prepFilter(recipe.prepMinutes)) {
      return false;
    }

    if (filters.dietary !== 'all' && !recipe.tags.includes(filters.dietary)) {
      return false;
    }

    if (!query) {
      return true;
    }

    // Search matches title, description, ingredient names and tags, case-insensitively.
    const ingredientText = recipe.ingredients.map((item) => item.name).join(' ');
    const haystack = `${recipe.title} ${recipe.description} ${ingredientText} ${recipe.tags.join(' ')}`.toLowerCase();
    return haystack.includes(query);
  });

  // 'name' (the default) falls through to an alphabetical sort.
  results = [...results].sort((a, b) => {
    if (filters.sortBy === 'prep') {
      return a.prepMinutes - b.prepMinutes;
    }

    if (filters.sortBy === 'total') {
      return a.prepMinutes + a.cookMinutes - (b.prepMinutes + b.cookMinutes);
    }

    return a.title.localeCompare(b.title);
  });

  return results;
}

function RecipesPage({
  recipes,
  plannedMeals,
  recipeStorageError,
  recipeViewRequest,
  isActive,
  onAddToPlan,
  onSaveRecipe,
}) {
  const { t } = useTranslation();
  // Store the id, not the recipe object, so the detail view always shows the
  // current version from `recipes`. null = show the grid.
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const [isAddRecipeOpen, setIsAddRecipeOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [mealType, setMealType] = useState('all');
  const [prepTime, setPrepTime] = useState('all');
  const [dietary, setDietary] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  // Other pages (e.g. the dashboard's "View Recipe Steps") open a recipe by
  // sending a request through App. Each request has a fresh requestId, so asking
  // for the same recipe twice still triggers this effect.
  useEffect(() => {
    if (recipeViewRequest) {
      setSelectedRecipeId(recipeViewRequest.recipeId);
    }
  }, [recipeViewRequest]);

  const selectedRecipe = useMemo(
    () => recipes.find((recipe) => recipe.id === selectedRecipeId) ?? null,
    [recipes, selectedRecipeId]
  );

  const visibleRecipes = useMemo(
    () =>
      filterAndSortRecipes(recipes, {
        search,
        mealType,
        prepTime,
        dietary,
        sortBy,
      }),
    [recipes, search, mealType, prepTime, dietary, sortBy]
  );

  // If the selected id no longer matches any recipe, selectedRecipe is null and
  // the grid is shown instead.
  if (selectedRecipe) {
    return (
      <RecipeDetail
        // Keyed by recipe so switching recipes resets servings and checkboxes.
        key={selectedRecipe.id}
        recipe={selectedRecipe}
        onBack={() => setSelectedRecipeId(null)}
        // Lets RecipeDetail scroll to the steps when it was opened from another page.
        focusInstructionsRequestId={recipeViewRequest?.requestId}
        isActive={isActive}
        onAddToPlan={onAddToPlan}
      />
    );
  }

  return (
    <div className="app recipes-page">
      <header className="recipes-header">
        <div className="recipes-header-copy">
          <p className="eyebrow">{t('03 — Recipe Library')}</p>
          <h1>{t('Recipes')}</h1>
          <p>{t('Find something delicious to make.')}</p>
        </div>
        <button
          type="button"
          className="recipe-add-btn"
          onClick={() => setIsAddRecipeOpen(true)}
        >
          + {t('Add Recipe')}
        </button>
      </header>

      {recipeStorageError && (
        <div className="mp-error" role="alert">
          {t('Saved recipes could not be loaded: {error}', { error: recipeStorageError })}
        </div>
      )}

      <section className="recipe-filters" aria-label={t('Search and filter recipes')}>
        <div className="recipe-search">
          <svg
            className="recipe-search-icon"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <label className="visually-hidden" htmlFor="recipe-search">
            {t('Search recipes')}
          </label>
          <input
            id="recipe-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('Search recipes or ingredients...')}
          />
        </div>

        <div className="recipe-filter-group">
          <label htmlFor="recipe-meal-type">{t('Meal type')}</label>
          <SelectMenu
            id="recipe-meal-type"
            className="recipe-filter-select"
            value={mealType}
            onChange={setMealType}
            options={[
              { value: 'all', label: t('All') },
              ...MEAL_CATEGORIES.map((category) => ({ value: category, label: t(category) })),
            ]}
          />
        </div>

        <div className="recipe-filter-group">
          <label htmlFor="recipe-prep-time">{t('Prep time')}</label>
          <SelectMenu
            id="recipe-prep-time"
            className="recipe-filter-select"
            value={prepTime}
            onChange={setPrepTime}
            options={[
              { value: 'all', label: t('All') },
              { value: 'under15', label: t('Under 15 mins') },
              { value: '15-30', label: t('15-30 mins') },
              { value: 'over30', label: t('Over 30 mins') },
            ]}
          />
        </div>

        <div className="recipe-filter-group">
          <label htmlFor="recipe-dietary">{t('Dietary')}</label>
          <SelectMenu
            id="recipe-dietary"
            className="recipe-filter-select"
            value={dietary}
            onChange={setDietary}
            options={[
              // Values match the tag strings stored on recipes (see RECIPE_TAGS).
              { value: 'all', label: t('All') },
              { value: 'Vegetarian', label: t('Vegetarian') },
              { value: 'High Protein', label: t('High Protein') },
              { value: 'Vegan', label: t('Vegan') },
              { value: 'Gluten-Free', label: t('Gluten-Free') },
            ]}
          />
        </div>

        <div className="recipe-filter-group">
          <label htmlFor="recipe-sort">{t('Sort by')}</label>
          <SelectMenu
            id="recipe-sort"
            className="recipe-filter-select"
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: 'name', label: t('Name') },
              { value: 'prep', label: t('Prep time') },
              { value: 'total', label: t('Total time') },
            ]}
          />
        </div>
      </section>

      <p className="recipe-results-count">
        {t('{count} recipes — Showing recipes for your current filters.', { count: visibleRecipes.length })}
      </p>

      {visibleRecipes.length === 0 ? (
        <p className="empty-message">{t('No recipes match your search or filters.')}</p>
      ) : (
        <div className="recipe-grid">
          {visibleRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onAddToPlan={onAddToPlan}
              plannedCount={plannedMeals.filter((meal) => meal.recipeId === recipe.id).length}
              onView={setSelectedRecipeId}
            />
          ))}
        </div>
      )}

      {/* Mounted only while open, so the form starts empty each time. */}
      {isAddRecipeOpen && (
        <RecipeFormModal
          onClose={() => setIsAddRecipeOpen(false)}
          onSave={onSaveRecipe}
        />
      )}
    </div>
  );
}

export default RecipesPage;
