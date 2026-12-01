// Modal form for creating a new user recipe. It validates locally, then calls
// onSave (App's handleSaveRecipe), which stores the recipe in localStorage and
// returns { ok, error }. The modal only closes once the save succeeds.
import { useEffect, useState } from 'react';
import { useTranslation } from '../i18n/useTranslation.js';
import { MEAL_CATEGORIES } from '../constants/mealCategories.js';
import { RECIPE_TAGS } from '../services/recipeStorage.js';
import { readImageFile } from '../utils/readImageFile.js';
import SelectMenu from './SelectMenu.jsx';

/** Blank ingredient row; `amount` is free text like "2 cups". */
function createIngredient() {
  return { name: '', amount: '' };
}

function RecipeFormModal({ onClose, onSave }) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [mealType, setMealType] = useState('');
  // Number fields are kept as strings (what the inputs give back) and only
  // converted to numbers when validating on submit.
  const [ingredients, setIngredients] = useState([createIngredient()]);
  const [instructions, setInstructions] = useState('');
  const [prepMinutes, setPrepMinutes] = useState('');
  const [cookMinutes, setCookMinutes] = useState('');
  const [servings, setServings] = useState('');
  const [calories, setCalories] = useState('');
  const [tags, setTags] = useState([]);
  // Base64 data URL of the chosen image (there is no server to upload to).
  const [imageUrl, setImageUrl] = useState('');
  const [imageFileName, setImageFileName] = useState('');
  // Validation/save messages. Most edits clear them so stale errors don't linger.
  const [errors, setErrors] = useState([]);
  const totalTime = (Number(prepMinutes) || 0) + (Number(cookMinutes) || 0);

  // While the modal is open: lock page scrolling behind it and close on Escape.
  // The cleanup restores whatever overflow value the body had before.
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
    setErrors([]);
    setIngredients((current) =>
      current.map((ingredient, ingredientIndex) =>
        ingredientIndex === index
          ? { ...ingredient, [field]: value }
          : ingredient
      )
    );
  }

  function toggleTag(tag) {
    setErrors([]);
    setTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
    );
  }

  function handleImageChange(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setErrors([]);
    if (!file.type.startsWith('image/')) {
      setErrors([t('Choose an image file.')]);
      setImageFileName('');
      input.value = '';
      return;
    }

    setImageFileName(file.name);
    // Reading is async; the input is cleared right away so picking the same file
    // again still fires onChange.
    readImageFile(file)
      .then(setImageUrl)
      .catch(() => {
        setImageFileName('');
        setErrors([t('The selected image could not be read.')]);
      });
    input.value = '';
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    // Fully blank rows are ignored. A row with only a name or only a quantity
    // counts as entered but incomplete, which fails the check below.
    const enteredIngredients = ingredients.filter(
      (ingredient) => ingredient.name.trim() || ingredient.amount.trim()
    );
    const recipeIngredients = enteredIngredients
      .filter((ingredient) => ingredient.name.trim() && ingredient.amount.trim())
      .map((ingredient) => ({
        name: ingredient.name.trim(),
        amount: ingredient.amount.trim(),
      }));
    // One step per non-empty line of the textarea.
    const steps = instructions.split(/\r?\n/).map((step) => step.trim()).filter(Boolean);
    const prepTime = Number(prepMinutes);
    const cookTime = Number(cookMinutes);
    const servingCount = Number(servings);
    const calorieCount = Number(calories);
    const validationErrors = [];

    if (!trimmedTitle) validationErrors.push(t('Recipe name is required.'));
    if (!MEAL_CATEGORIES.includes(mealType)) {
      validationErrors.push(t('Meal category is required.'));
    }
    if (
      recipeIngredients.length === 0 ||
      recipeIngredients.length !== enteredIngredients.length
    ) {
      validationErrors.push(t('Ingredients are required.'));
    }
    if (steps.length === 0) {
      validationErrors.push(t('Cooking instructions are required.'));
    }
    if (prepMinutes.trim() === '') {
      validationErrors.push(t('Preparation time is required.'));
    } else if (!Number.isInteger(prepTime) || prepTime < 0) {
      validationErrors.push(t('Time must be a nonnegative whole number.'));
    }
    if (cookMinutes.trim() === '') {
      validationErrors.push(t('Cook time is required.'));
    } else if (!Number.isInteger(cookTime) || cookTime < 0) {
      validationErrors.push(t('Time must be a nonnegative whole number.'));
    }
    if (servings.trim() === '') {
      validationErrors.push(t('Servings is required.'));
    } else if (!Number.isInteger(servingCount) || servingCount < 1) {
      validationErrors.push(t('Servings must be a positive whole number.'));
    }
    if (calories.trim() !== '' && (!Number.isInteger(calorieCount) || calorieCount < 0)) {
      validationErrors.push(t('Calories must be a nonnegative whole number.'));
    }
    if (!imageUrl) validationErrors.push(t('Food image is required.'));

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Shape must match what recipeStorage validates; App adds the id.
    const result = onSave({
      title: trimmedTitle,
      description: '',
      imageUrl,
      tags,
      mealType,
      prepMinutes: prepTime,
      cookMinutes: cookTime,
      servings: servingCount,
      // Optional field: blank is saved as null ("unknown"), not 0.
      caloriesPerServing: calories.trim() === '' ? null : calorieCount,
      ingredients: recipeIngredients,
      steps,
    });

    if (!result?.ok) {
      setErrors([
        t('Recipe could not be saved: {error}', {
          error: result?.error ?? t('Unknown error'),
        }),
      ]);
      return;
    }

    onClose();
  }

  return (
    <div
      className="mp-modal-backdrop"
      role="presentation"
      // Clicking the backdrop (not the dialog itself) closes the modal. mousedown is
      // used so a text selection that ends outside the dialog doesn't close it.
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="mp-modal recipe-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recipe-form-title"
      >
        <header className="mp-modal-header">
          <div>
            <p className="mp-eyebrow">{t('CREATE A RECIPE')}</p>
            <h2 id="recipe-form-title">{t('Add Recipe')}</h2>
          </div>
          <button
            type="button"
            className="mp-icon-button"
            aria-label={t('Close dialog')}
            onClick={onClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        {/* noValidate turns off browser validation bubbles; handleSubmit shows translated errors instead. */}
        <form className="mp-meal-form" noValidate onSubmit={handleSubmit}>
          <label className="mp-form-field">
            <span>{t('Recipe name')} <span className="mp-required">*</span></span>
            <input
              autoFocus
              type="text"
              maxLength={120}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setErrors([]);
              }}
            />
          </label>

          <label className="mp-form-field">
            <span>{t('Meal category')} <span className="mp-required">*</span></span>
            <SelectMenu
              className="mp-select"
              id="recipe-meal-category-select"
              value={mealType}
              onChange={(value) => {
                setMealType(value);
                setErrors([]);
              }}
              required
              options={[
                { value: '', label: t('Choose a category') },
                ...MEAL_CATEGORIES.map((category) => ({
                  value: category,
                  label: t(category),
                })),
              ]}
            />
          </label>

          <fieldset className="mp-ingredients-fieldset">
            <legend>{t('Ingredients')} <span className="mp-required">*</span></legend>
            <p className="mp-field-hint">{t('Add an ingredient name and a quantity.')}</p>
            <div className="mp-ingredient-list">
              {ingredients.map((ingredient, index) => (
                // Index keys: rows have no id. Removing a row re-keys the ones after it, which
                // is fine here because the inputs are fully controlled.
                <div className="mp-ingredient-row" key={index}>
                  <input
                    type="text"
                    aria-label={t('Ingredient {number}', { number: index + 1 })}
                    placeholder={t('Ingredient')}
                    maxLength={100}
                    value={ingredient.name}
                    onChange={(event) => updateIngredient(index, 'name', event.target.value)}
                  />
                  <input
                    type="text"
                    aria-label={t('Quantity for ingredient {number}', { number: index + 1 })}
                    placeholder={t('Quantity')}
                    maxLength={40}
                    value={ingredient.amount}
                    onChange={(event) => updateIngredient(index, 'amount', event.target.value)}
                  />
                  <button
                    type="button"
                    className="mp-remove-ingredient"
                    aria-label={t('Remove ingredient {number}', { number: index + 1 })}
                    onClick={() => {
                      setErrors([]);
                      setIngredients((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index)
                      );
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="mp-add-ingredient"
              onClick={() => {
                setErrors([]);
                setIngredients((current) => [...current, createIngredient()]);
              }}
            >
              <span aria-hidden="true">+</span> {t('Add ingredient')}
            </button>
          </fieldset>

          <label className="mp-form-field">
            <span>{t('Cooking instructions')} <span className="mp-required">*</span></span>
            <textarea
              className="recipe-instructions"
              rows="5"
              value={instructions}
              onChange={(event) => {
                setInstructions(event.target.value);
                setErrors([]);
              }}
            />
            <span className="mp-field-hint">{t('Enter each instruction on a separate line.')}</span>
          </label>

          <div className="mp-form-row">
            <label className="mp-form-field">
              <span>{t('Preparation time')} <span className="mp-required">*</span></span>
              <div className="mp-number-suffix">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={prepMinutes}
                  onChange={(event) => {
                    setPrepMinutes(event.target.value);
                    setErrors([]);
                  }}
                />
                <span>{t('min')}</span>
              </div>
            </label>
            <label className="mp-form-field">
              <span>{t('Cook time')} <span className="mp-required">*</span></span>
              <div className="mp-number-suffix">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={cookMinutes}
                  onChange={(event) => {
                    setCookMinutes(event.target.value);
                    setErrors([]);
                  }}
                />
                <span>{t('min')}</span>
              </div>
            </label>
          </div>
          <p className="recipe-total-time">
            {t('Total time')}: <strong>{totalTime}</strong> {t('min')}
          </p>

          <div className="mp-form-row">
            <label className="mp-form-field">
              <span>{t('Servings')} <span className="mp-required">*</span></span>
              <input
                type="number"
                min="1"
                step="1"
                value={servings}
                onChange={(event) => {
                  setServings(event.target.value);
                  setErrors([]);
                }}
              />
            </label>
            <label className="mp-form-field">
              <span>
                {t('Calories per serving')}{' '}
                <span className="mp-field-hint-inline">{t('(optional)')}</span>
              </span>
              <div className="mp-number-suffix">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={calories}
                  onChange={(event) => {
                    setCalories(event.target.value);
                    setErrors([]);
                  }}
                />
                <span>kcal</span>
              </div>
            </label>
          </div>

          <fieldset className="mp-ingredients-fieldset">
            <legend>{t('Dietary tags')}</legend>
            <p className="mp-field-hint">{t('Select any that apply.')}</p>
            <div className="recipe-tag-options">
              {RECIPE_TAGS.map((tag) => (
                <label className="recipe-tag-option" key={tag}>
                  <input
                    type="checkbox"
                    checked={tags.includes(tag)}
                    onChange={() => toggleTag(tag)}
                  />
                  <span>{t(tag)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mp-form-field">
            <span>{t('Food image')} <span className="mp-required">*</span></span>
            <div className="mp-file-picker">
              <input
                id="recipe-image-file-input"
                className="mp-file-input"
                type="file"
                accept="image/*"
                aria-label={t('Food image')}
                onChange={handleImageChange}
              />
              <label className="mp-file-button" htmlFor="recipe-image-file-input">
                {t('Choose file')}
              </label>
              <span className="mp-file-name" aria-live="polite">
                {imageFileName || t('No file selected')}
              </span>
            </div>
          </div>

          {imageUrl && (
            <div className="mp-image-preview">
              <img src={imageUrl} alt={t('Meal preview')} />
            </div>
          )}

          {errors.length > 0 && (
            <div className="mp-error" role="alert">
              <ul>
                {errors.map((error) => <li key={error}>{error}</li>)}
              </ul>
            </div>
          )}

          <footer className="mp-modal-actions">
            <button type="button" className="mp-button mp-button-secondary" onClick={onClose}>
              {t('Cancel')}
            </button>
            <button type="submit" className="mp-button mp-button-primary">
              {t('Save Recipe')}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default RecipeFormModal;
