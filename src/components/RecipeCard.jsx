// One tile in the RecipesPage grid: image, primary tag, quick stats and the
// View / Add to Plan buttons. All actions are passed up to RecipesPage/App.
// Note: the useTranslation import sits at the bottom of this file. ES imports are
// hoisted, so it still works, but it can be easy to miss.
import { getCaloriesPerServing } from '../utils/recipeMeal.js';

/** Shared SVG wrapper for the small stat icons; callers pass the paths as children. */
function MetaIcon({ children }) {
  return (
    <svg
      className="recipe-meta-icon"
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

function RecipeCard({
  recipe,
  plannedCount = 0,
  onView,
  onAddToPlan,
}) {
  const { t } = useTranslation();
  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
  // Only the first tag fits on the image badge; RecipeDetail shows all of them.
  const primaryTag = recipe.tags[0];

  return (
    <article className="recipe-card">
      <div className="recipe-card-media">
        <img src={recipe.imageUrl} alt={recipe.title} loading="lazy" />
        {primaryTag && <span className="recipe-tag">{t(primaryTag)}</span>}
      </div>

      <div className="recipe-card-body">
        <h3>{recipe.title}</h3>

        <ul className="recipe-card-meta">
          <li>
            <MetaIcon>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </MetaIcon>
            <span>{totalMinutes} {t('min')}</span>
          </li>
          <li>
            <MetaIcon>
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="3" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </MetaIcon>
            <span>
              {recipe.servings} {t(recipe.servings === 1 ? 'serving' : 'servings')}
            </span>
          </li>
          <li>
            <MetaIcon>
              <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
            </MetaIcon>
            <span>{recipe.ingredients.length} {t('ingredients')}</span>
          </li>
          {/* Calories are optional (user recipes may leave them blank), so hide the row when unknown. */}
          {getCaloriesPerServing(recipe) != null && (
            <li>
              <MetaIcon>
                <path d="M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.8 1.5-3.7.2 1.4.9 2.2 1.8 2.6C11 8 11 5.5 12 3Z" />
              </MetaIcon>
              <span>{t('{calories} kcal / serving', { calories: getCaloriesPerServing(recipe) })}</span>
            </li>
          )}
        </ul>

        <p className="recipe-card-steps">
          <MetaIcon>
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </MetaIcon>
          <span>
            {recipe.steps.length} {t(recipe.steps.length === 1 ? 'prep step' : 'prep steps')}
          </span>
        </p>

        <div className="recipe-card-actions">
          <button type="button" className="recipe-btn-secondary" onClick={() => onView(recipe.id)}>
            {t('View Recipe')}
          </button>
          <button
            type="button"
            className="recipe-btn-primary"
            // No servings argument here, so the meal planner uses the recipe's default.
            onClick={() => onAddToPlan(recipe.id)}
          >
            {t('Add to Plan')}
          </button>
        </div>
        {plannedCount > 0 && (
          <p className="recipe-planned-count">
            {t('{count} planned', { count: plannedCount })}
          </p>
        )}
      </div>
    </article>
  );
}

export default RecipeCard;
import { useTranslation } from '../i18n/useTranslation.js';
