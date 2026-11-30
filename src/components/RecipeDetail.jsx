// Full view of one recipe, shown by RecipesPage in place of the grid. Ingredient
// checkboxes, step ticks and the servings adjuster are temporary UI state (not
// saved); only "Add to Meal Plan" sends anything back to App.
import { useEffect, useMemo, useRef, useState } from 'react';
import { getCaloriesPerServing } from '../utils/recipeMeal.js';
import { useTranslation } from '../i18n/useTranslation.js';
import { scaleQuantityText } from '../utils/quantityParser.js';

/** Shared SVG wrapper for the stat icons; callers pass the paths as children. */
function StatIcon({ children }) {
  return (
    <svg
      className="recipe-stat-icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function RecipeDetail({
  recipe,
  onBack,
  focusInstructionsRequestId,
  isActive,
  onAddToPlan,
}) {
  const { t } = useTranslation();
  const instructionsHeadingRef = useRef(null);
  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
  // State below is initialised from `recipe` once. This assumes the component is
  // remounted when a different recipe opens (normally true, since the user goes
  // back to the grid first); RecipesPage does not pass a `key` to force it.
  const [checkedIngredients, setCheckedIngredients] = useState(() =>
    recipe.ingredients.map(() => false)
  );
  const [completedSteps, setCompletedSteps] = useState(() => recipe.steps.map(() => false));
  // Servings shown here; ingredient amounts and calorie totals are scaled to it.
  const [servings, setServings] = useState(recipe.servings);
  const caloriesPerServing = getCaloriesPerServing(recipe);

  const completedStepCount = useMemo(
    () => completedSteps.filter(Boolean).length,
    [completedSteps]
  );

  // When opened via "View Recipe Steps", jump to the instructions. Waits for
  // isActive because App hides inactive pages, and a hidden element can't be
  // scrolled to. preventScroll stops focus() from fighting the smooth scroll.
  useEffect(() => {
    if (!isActive || !focusInstructionsRequestId) return;
    instructionsHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    instructionsHeadingRef.current?.focus({ preventScroll: true });
  }, [focusInstructionsRequestId, isActive]);

  function toggleIngredient(index) {
    setCheckedIngredients((current) =>
      current.map((checked, i) => (i === index ? !checked : checked))
    );
  }

  function toggleStep(index) {
    setCompletedSteps((current) =>
      current.map((done, i) => (i === index ? !done : done))
    );
  }

  function adjustServings(delta) {
    // Never go below 1 serving (scaling by 0 would blank out every amount).
    setServings((current) => Math.max(1, current + delta));
  }

  return (
    <div className="app recipes-page recipe-detail-page">
      <button type="button" className="recipe-back-link" onClick={onBack}>
        {t('← Back to Recipes')}
      </button>

      <section className="recipe-detail-hero">
        <div className="recipe-detail-image">
          <img src={recipe.imageUrl} alt={recipe.title} />
        </div>

        <div className="recipe-detail-summary">
          <p className="eyebrow">{t('04 — Recipe Details')}</p>
          <div className="recipe-detail-tags">
            {recipe.tags.map((tag) => (
              <span className="recipe-tag recipe-tag-inline" key={tag}>
                {t(tag)}
              </span>
            ))}
          </div>
          <h1>{recipe.title}</h1>
          <p className="recipe-detail-description">{recipe.description}</p>

          <dl className="recipe-stats">
            <div>
              <dt>
                <StatIcon>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </StatIcon>
                {t('Prep')}
              </dt>
              <dd>{recipe.prepMinutes} {t('min')}</dd>
            </div>
            <div>
              <dt>
                <StatIcon>
                  <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
                </StatIcon>
                {t('Cook')}
              </dt>
              <dd>{recipe.cookMinutes} {t('min')}</dd>
            </div>
            <div>
              <dt>
                <StatIcon>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </StatIcon>
                {t('Total')}
              </dt>
              <dd>{totalMinutes} {t('min')}</dd>
            </div>
            <div>
              <dt>
                <StatIcon>
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="3" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </StatIcon>
                {t('Serves')}
              </dt>
              <dd>{servings}</dd>
            </div>
            <div>
              <dt>
                <StatIcon>
                  <path d="M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.8 1.5-3.7.2 1.4.9 2.2 1.8 2.6C11 8 11 5.5 12 3Z" />
                  <path d="M12 21a7 7 0 0 0 7-7" />
                </StatIcon>
                {t('Calories')}
              </dt>
              <dd>
                {caloriesPerServing != null ? (
                  <>
                    {caloriesPerServing} kcal
                    <span className="recipe-stat-note">{t('per serving')}</span>
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            className="recipe-btn-primary recipe-add-to-plan"
            // Passes the adjusted servings so the planned meal uses them.
            onClick={() => onAddToPlan(recipe.id, servings)}
          >
            {t('Add to Meal Plan')}
          </button>
        </div>
      </section>

      <div className="recipe-detail-columns">
        <section className="recipe-detail-section" aria-labelledby="ingredients-heading">
          <p className="recipe-section-slogan">{t("What you'll need")}</p>
          <div className="recipe-section-heading-row">
            <h2 id="ingredients-heading">{t('Ingredients')}</h2>
            <div className="recipe-servings-toggle" aria-label={t('Adjust servings')}>
              <button type="button" onClick={() => adjustServings(-1)} aria-label={t('Decrease servings')}>
                −
              </button>
              <span>{servings} {t('servings')}</span>
              <button type="button" onClick={() => adjustServings(1)} aria-label={t('Increase servings')}>
                +
              </button>
            </div>
          </div>
          {caloriesPerServing != null && (
            <p className="recipe-calorie-total">
              {t('{servings} servings · {calories} kcal total', {
                servings,
                calories: caloriesPerServing * servings,
              })}
            </p>
          )}

          <ul className="recipe-ingredient-list">
            {recipe.ingredients.map((ingredient, index) => (
              // Keyed by name, so this assumes a recipe doesn't list the same ingredient twice.
              <li key={ingredient.name}>
                <label>
                  <input
                    type="checkbox"
                    checked={checkedIngredients[index]}
                    onChange={() => toggleIngredient(index)}
                  />
                  <span className="recipe-ingredient-name">{ingredient.name}</span>
                  <span className="recipe-ingredient-amount">
                    {/* Amounts are free text ("2 cups"); scaleQuantityText scales the leading number. */}
                    {scaleQuantityText(ingredient.amount, servings / recipe.servings)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section className="recipe-detail-section" aria-labelledby="instructions-heading">
          <p className="recipe-section-slogan">{t('Prep and Cook')}</p>
          <div className="recipe-section-heading-row">
            {/* tabIndex -1 makes the heading focusable from code (see the effect above) without adding it to tab order. */}
            <h2 id="instructions-heading" ref={instructionsHeadingRef} tabIndex={-1}>
              {t('Cooking Instructions')}
            </h2>
            <p className="recipe-step-progress">
              {completedStepCount} {t('of {count} complete', { count: recipe.steps.length })}
            </p>
          </div>

          <ol className="recipe-step-list">
            {recipe.steps.map((step, index) => (
              <li key={step} className={completedSteps[index] ? 'complete' : ''}>
                <button
                  type="button"
                  className="recipe-step-number"
                  aria-pressed={completedSteps[index]}
                  onClick={() => toggleStep(index)}
                >
                  {index + 1}
                </button>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

export default RecipeDetail;
