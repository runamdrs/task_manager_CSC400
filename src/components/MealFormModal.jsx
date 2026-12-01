// Add/edit meal dialog used by MealPlanner. Keeps its own form state, which is
// initialised once from props (MealPlanner remounts it via `key` for a new
// meal/slot). Validates input and hands a meal object to onSave; saving and
// slot-conflict detection happen in the parent.
import { useEffect, useState } from 'react';
import { useTranslation } from '../i18n/useTranslation.js';
import { MEAL_CATEGORIES } from '../constants/mealCategories.js';
import {
  createMealFromRecipe,
  getCaloriesPerServing,
  getRecipeIngredients,
} from '../utils/recipeMeal.js';
import { readImageFile } from '../utils/readImageFile.js';
import { estimateCalories } from '../utils/calorieEstimator.js';
import SelectMenu from './SelectMenu.jsx';

function createIngredient() {
  return { name: '', quantity: '' };
}

function MealFormModal({
  meal,
  initialDate,
  initialCategory,
  initialRecipe,
  initialServings,
  recipes,
  occupiedMeal,
  onClose,
  onSave,
  onEditOccupied,
}) {
  const { t } = useTranslation();
  // When opened from "Add to plan", prefill fields from the recipe. Each field
  // below prefers the meal being edited, then this, then an empty default.
  const initialRecipeMeal = initialRecipe
    ? createMealFromRecipe(
      initialRecipe,
      initialDate,
      initialCategory,
      undefined,
      initialServings ?? initialRecipe.servings
    )
    : null;
  const [recipeId, setRecipeId] = useState(meal?.recipeId ?? initialRecipeMeal?.recipeId ?? '');
  const [name, setName] = useState(meal?.name ?? initialRecipeMeal?.name ?? '');
  const [date, setDate] = useState(meal?.date ?? initialDate);
  const [category, setCategory] = useState(meal?.category ?? initialCategory);
  const [ingredients, setIngredients] = useState(
    meal?.ingredients?.length
      ? meal.ingredients
      : initialRecipeMeal
        ? initialRecipeMeal.ingredients
        : [createIngredient()]
  );
  const [preparationTime, setPreparationTime] = useState(
    meal
      ? String(meal.preparationTime)
      : initialRecipeMeal
        ? String(initialRecipeMeal.preparationTime)
        : ''
  );
  // Image is a data URL (or recipe image URL), since there's no file server.
  const [image, setImage] = useState(meal?.image ?? initialRecipeMeal?.image ?? '');
  const [imageFileName, setImageFileName] = useState('');
  const [error, setError] = useState('');
  const availableRecipes = recipes ?? [];
  const selectedRecipe = availableRecipes.find((item) => item.id === recipeId) ?? null;
  // Recipe the edited meal was originally made from; fills in servings and
  // calories for older saved meals that don't store them.
  const mealRecipe = availableRecipes.find((item) => item.id === meal?.recipeId) ?? null;
  const [servings, setServings] = useState(
    () => meal?.servings ?? initialRecipeMeal?.servings ?? mealRecipe?.servings ?? 1
  );
  // Kept as a string so the input can be empty; parsed into caloriesNumber below.
  const [calories, setCalories] = useState(() => {
    const value =
      meal?.caloriesPerServing ??
      initialRecipeMeal?.caloriesPerServing ??
      getCaloriesPerServing(mealRecipe);
    return value == null ? '' : String(value);
  });
  // Result of the last "Estimate" click; cleared once the user edits by hand.
  const [estimate, setEstimate] = useState(null);
  const caloriesNumber = calories.trim() === '' ? null : Number(calories);
  const hasCalories = Number.isFinite(caloriesNumber) && caloriesNumber >= 0;

  function changeServings(nextServings) {
    const clamped = Math.min(99, Math.max(1, nextServings));
    setServings(clamped);
    if (selectedRecipe) {
      // Recipe amounts are rescaled from the recipe itself so they never drift;
      // calories per serving stay the same.
      setIngredients(getRecipeIngredients(selectedRecipe, clamped));
    } else if (estimate?.calories > 0) {
      // Custom ingredients are the whole dish, so an estimate splits differently.
      setCalories(String(Math.round(estimate.calories / clamped)));
    }
  }

  // The estimator totals the whole ingredient list, so divide by servings to
  // get the per-serving value the field expects.
  function handleEstimateCalories() {
    const result = estimateCalories(ingredients);
    setEstimate(result);
    if (result.matchedCount > 0 && result.calories > 0) {
      setCalories(String(Math.round(result.calories / servings)));
    }
  }

  // While open: lock page scrolling behind the modal and close on Escape.
  // The cleanup restores whatever overflow value was there before.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  function updateIngredient(index, field, value) {
    // Ingredients changed, so the previous estimate no longer applies.
    setEstimate(null);
    setIngredients((current) =>
      current.map((ingredient, ingredientIndex) =>
        ingredientIndex === index
          ? { ...ingredient, [field]: value }
          : ingredient
      )
    );
  }

  function handleRecipeSelection(selectedId) {
    setRecipeId(selectedId);
    const recipe = availableRecipes.find((item) => item.id === selectedId);
    setEstimate(null);
    if (!recipe) {
      // Back to "Custom meal": drop what the recipe filled in. When editing a
      // meal that was already custom, restore its own saved details instead.
      const original = meal && !meal.recipeId ? meal : null;
      setName(original?.name ?? '');
      setIngredients(original?.ingredients?.length ? original.ingredients : [createIngredient()]);
      setPreparationTime(original ? String(original.preparationTime) : '');
      setImage(original?.image ?? '');
      setServings(original?.servings ?? 1);
      setCalories(original?.caloriesPerServing == null ? '' : String(original.caloriesPerServing));
      return;
    }

    setName(recipe.title);
    setServings(recipe.servings);
    const recipeCalories = getCaloriesPerServing(recipe);
    setCalories(recipeCalories == null ? '' : String(recipeCalories));
    setIngredients(getRecipeIngredients(recipe, recipe.servings));
    setPreparationTime(String(recipe.prepMinutes + recipe.cookMinutes));
    setImage(recipe.imageUrl ?? '');
  }

  function handleImageChange(event) {
    const input = event.currentTarget;
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError(t('Choose an image file.'));
      setImageFileName('');
      input.value = '';
      return;
    }

    setImageFileName(file.name);
    readImageFile(file)
      .then((image) => {
        setImage(image);
        setError('');
      })
      .catch(() => {
        setImageFileName('');
        setError(t('The selected image could not be read.'));
      });
    // Reset the input so choosing the same file again still fires onChange.
    input.value = '';
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const time = Number(preparationTime);
    if (!trimmedName) {
      setError(t('Meal name is required.'));
      return;
    }
    if (!date) {
      setError(t('Choose a calendar date.'));
      return;
    }
    if (!MEAL_CATEGORIES.includes(category)) {
      setError(t('Choose a meal category.'));
      return;
    }
    if (preparationTime.trim() === '' || !Number.isFinite(time) || time < 0) {
      setError(t('Preparation time must be a nonnegative number of minutes.'));
      return;
    }
    if (calories.trim() !== '' && !hasCalories) {
      setError(t('Calories must be a nonnegative number.'));
      return;
    }

    const result = onSave({
      ...(meal ? { id: meal.id } : {}),
      recipeId: recipeId || null,
      name: trimmedName,
      date,
      category,
      ingredients: ingredients
        .map(({ name: ingredientName, quantity }) => ({
          name: ingredientName.trim(),
          quantity: quantity.trim(),
        }))
        // Blank rows are allowed while editing but not saved.
        .filter((ingredient) => ingredient.name),
      preparationTime: time,
      image,
      servings,
      caloriesPerServing: hasCalories ? Math.round(caloriesNumber) : null,
    });

    // On success the parent closes the modal. A slot conflict comes back as
    // the occupiedMeal prop instead of an error message.
    if (!result.ok && result.error) {
      setError(t('Meal could not be saved: {error}', { error: result.error }));
    }
  }

  return (
    <div
      className="mp-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        // Close only on clicks on the backdrop itself, not inside the dialog.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="mp-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mp-modal-title"
      >
        <header className="mp-modal-header">
          <div>
            <p className="mp-eyebrow">{meal ? t('UPDATE YOUR PLAN') : t('PLAN A MEAL')}</p>
            <h2 id="mp-modal-title">{meal ? t('Edit Meal') : t('Add Meal')}</h2>
          </div>
          <button type="button" className="mp-icon-button" aria-label={t('Close dialog')} onClick={onClose}>
            <span aria-hidden="true">×</span>
          </button>
        </header>

        {/* noValidate: handleSubmit does validation so messages are translated. */}
        <form className="mp-meal-form" noValidate onSubmit={handleSubmit}>
          <label className="mp-form-field">
            <span>{t('Choose a recipe')}</span>
            <SelectMenu
              className="mp-select"
              id="meal-recipe-select"
              value={recipeId}
              onChange={handleRecipeSelection}
              options={[
                { value: '', label: t('Custom meal') },
                ...(availableRecipes.length === 0
                  ? [{ value: '', label: t('No recipes available yet'), disabled: true }]
                  : availableRecipes.map((recipe) => ({
                      value: recipe.id,
                      label: recipe.title,
                    }))),
              ]}
            />
            <span className="mp-field-hint">
              {t('Selecting a recipe fills in its name, ingredients, prep time, and image.')}
            </span>
          </label>

          <label className="mp-form-field">
            <span>{t('Meal name')} <span className="mp-required">*</span></span>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t('e.g. Roasted vegetable bowl')}
              maxLength={120}
            />
          </label>

          <div className="mp-form-row">
            <label className="mp-form-field">
              <span>{t('Calendar date')} <span className="mp-required">*</span></span>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </label>
            <label className="mp-form-field">
              <span>{t('Meal category')} <span className="mp-required">*</span></span>
              <SelectMenu
                className="mp-select"
                id="meal-category-select"
                value={category}
                onChange={setCategory}
                required
                options={[
                  { value: '', label: t('Choose a category') },
                  ...MEAL_CATEGORIES.map((item) => ({ value: item, label: t(item) })),
                ]}
              />
            </label>
          </div>

          <fieldset className="mp-ingredients-fieldset">
            <legend>{t('Ingredients')}</legend>
            <p className="mp-field-hint">{t('Add an ingredient name and an optional quantity.')}</p>
            <div className="mp-ingredient-list">
              {ingredients.map((ingredient, index) => (
                <div className="mp-ingredient-row" key={index}>
                  <input
                    type="text"
                    aria-label={t('Ingredient {number}', { number: index + 1 })}
                    value={ingredient.name}
                    onChange={(event) => updateIngredient(index, 'name', event.target.value)}
                    placeholder={t('Ingredient')}
                    maxLength={100}
                  />
                  <input
                    type="text"
                    aria-label={t('Quantity for ingredient {number}', { number: index + 1 })}
                    value={ingredient.quantity}
                    onChange={(event) => updateIngredient(index, 'quantity', event.target.value)}
                    placeholder={t('Quantity (optional)')}
                    maxLength={40}
                  />
                  <button
                    type="button"
                    className="mp-remove-ingredient"
                    aria-label={t('Remove ingredient {number}', { number: index + 1 })}
                    onClick={() => setIngredients((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="mp-add-ingredient" onClick={() => setIngredients((current) => [...current, createIngredient()])}>
              <span aria-hidden="true">+</span> {t('Add ingredient')}
            </button>
          </fieldset>

          <section className="mp-servings-panel" aria-labelledby="mp-servings-heading">
            <h3 id="mp-servings-heading" className="mp-servings-heading">
              {t('Servings & calories')}
            </h3>
            <div className="mp-servings-field">
              <span className="mp-servings-label" id="mp-servings-label">{t('Servings')}</span>
              <div className="mp-servings-stepper" role="group" aria-labelledby="mp-servings-label">
                <button
                  type="button"
                  aria-label={t('Decrease servings')}
                  disabled={servings <= 1}
                  onClick={() => changeServings(servings - 1)}
                >
                  −
                </button>
                <span aria-live="polite">{servings}</span>
                <button
                  type="button"
                  aria-label={t('Increase servings')}
                  disabled={servings >= 99}
                  onClick={() => changeServings(servings + 1)}
                >
                  +
                </button>
              </div>
            </div>
            <p className="mp-field-hint">
              {selectedRecipe
                ? t('Ingredient amounts and the grocery list update to match.')
                : t('How many servings the ingredients above make.')}
            </p>

            <div className="mp-calories-field">
              <label className="mp-servings-label" htmlFor="mp-calories-input">
                {t('Calories per serving')}{' '}
                <span className="mp-field-hint-inline">{t('(optional)')}</span>
              </label>
              <div className="mp-calories-controls">
                <div className="mp-number-suffix">
                  <input
                    id="mp-calories-input"
                    type="number"
                    min="0"
                    step="1"
                    value={calories}
                    onChange={(event) => {
                      setCalories(event.target.value);
                      setEstimate(null);
                    }}
                  />
                  <span>kcal</span>
                </div>
                <button type="button" className="mp-estimate-button" onClick={handleEstimateCalories}>
                  {t('Estimate from ingredients')}
                </button>
              </div>
            </div>

            {estimate && (
              <p
                className={`mp-estimate-note${estimate.matchedCount === 0 ? ' mp-estimate-note-warning' : ''}`}
                role="status"
              >
                {estimate.matchedCount === 0
                  ? t("Couldn't recognize these ingredients. Enter calories yourself.")
                  : t('Estimated from {matched} of {total} ingredients.', {
                    matched: estimate.matchedCount,
                    total: estimate.countedCount,
                  })}
                {estimate.matchedCount > 0 && estimate.unmatched.length > 0 && (
                  <> {t('Not included: {names}.', { names: estimate.unmatched.join(', ') })}</>
                )}
              </p>
            )}

            {hasCalories && (
              <p className="mp-calories">
                <strong>{Math.round(caloriesNumber)} kcal</strong> {t('per serving')}
                <span aria-hidden="true"> · </span>
                <strong>{Math.round(caloriesNumber) * servings} kcal</strong> {t('total')}
              </p>
            )}
          </section>

          <div className="mp-form-row">
            <label className="mp-form-field">
              <span>{t('Preparation time')} <span className="mp-required">*</span></span>
              <div className="mp-number-suffix">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={preparationTime}
                  onChange={(event) => setPreparationTime(event.target.value)}
                  placeholder="30"
                />
                <span>{t('min')}</span>
              </div>
            </label>
            <div className="mp-form-field">
              <span>{t('Food image')} <span className="mp-field-hint-inline">{t('(optional)')}</span></span>
              <div className="mp-file-picker">
                <input
                  id="meal-image-file-input"
                  className="mp-file-input"
                  type="file"
                  accept="image/*"
                  aria-label={t('Food image')}
                  onChange={handleImageChange}
                />
                <label className="mp-file-button" htmlFor="meal-image-file-input">
                  {t('Choose file')}
                </label>
                <span className="mp-file-name" aria-live="polite">
                  {imageFileName || t('No file selected')}
                </span>
              </div>
            </div>
          </div>

          {image && (
            <div className="mp-image-preview">
              <img src={image} alt={t('Meal preview')} />
              <button type="button" className="mp-remove-image" onClick={() => setImage('')}>
                {t('Remove image')}
              </button>
            </div>
          )}

          {occupiedMeal && (
            <div className="mp-slot-conflict" role="alert">
              <p>
                {t('{category} on {date} already contains “{name}”. Edit the existing meal or choose another slot.', {
                  category: t(occupiedMeal.category),
                  date: occupiedMeal.date,
                  name: occupiedMeal.name,
                })}
              </p>
              <button type="button" onClick={() => onEditOccupied(occupiedMeal)}>
                {t('Edit existing meal')}
              </button>
            </div>
          )}
          {error && <p className="mp-error" role="alert">{error}</p>}

          <div className="mp-modal-actions">
            <button type="button" className="mp-button mp-button-secondary" onClick={onClose}>
              {t('Cancel')}
            </button>
            <button type="submit" className="mp-button mp-button-primary">
              {meal ? t('Save Changes') : t('Save Meal')}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default MealFormModal;
