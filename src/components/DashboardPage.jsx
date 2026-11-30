// Dashboard (home) page: a read-only overview of the week built from data App
// already holds (planned meals, derived grocery list, recipes). The only things
// it changes are grocery checkmarks (via App) and local cooking-step ticks.
import { useMemo, useState } from 'react';
import { getFoodIcon } from '../utils/foodIcons.js';
import { useTranslation } from '../i18n/useTranslation.js';
import {
  MEAL_CATEGORIES,
  getTodayPrep,
} from '../selectors/grocery.js';
import { getWeekdayName } from '../utils/dates.js';

// Inline SVG contents for the dashboard icons, keyed by name, so no icon
// library is needed. Each entry is drawn inside DashboardIcon's 24x24 viewBox.
const ICON_PATHS = {
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" />
      <path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20M8 7h8" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.4L22 8H6" />
      <circle cx="10" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </>
  ),
  checklist: (
    <>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="m3.5 6 1.2 1.2L7 4.8M3.5 12l1.2 1.2L7 10.8M3.5 18l1.2 1.2L7 16.8" />
    </>
  ),
};

function DashboardIcon({ name, className = '' }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

/** Clickable summary tile that navigates to another page; `label` and `hint` are translation keys. */
function SummaryCard({ icon, label, destination, hint, summary, children, onNavigate }) {
  const { t } = useTranslation();

  return (
    // The whole card is one button, so the aria-label repeats the visible text
    // (plus an optional spoken summary) for screen readers.
    <button
      className="dashboard-summary-card"
      type="button"
      aria-label={summary ? `${t(label)}. ${summary}. ${t(hint)}` : `${t(label)}. ${t(hint)}`}
      onClick={() => onNavigate(destination)}
    >
      <span className="dashboard-icon-wrap">
        <DashboardIcon name={icon} className="dashboard-icon" />
      </span>
      <div className="dashboard-summary-content">
        {/* A real <h2> isn't allowed inside a <button>, so the heading role is applied to a span. */}
        <span className="dashboard-summary-title" role="heading" aria-level="2">
          {t(label)}
        </span>
        {children}
        <span className="dashboard-summary-hint">
          {t(hint)} <span aria-hidden="true">→</span>
        </span>
      </div>
    </button>
  );
}

/** Lists this week's meals; expects the display-ready shape built in DashboardPage (day, type, isPast, ...). */
function PlannedMealsCard({ meals, onNavigate }) {
  const { t } = useTranslation();

  return (
    <section className="dashboard-card weekly-meal-card">
      <div className="dashboard-section-heading">
        <div>
          <p className="dashboard-eyebrow">{t('Meal Plan')}</p>
          <h2>{t('Coming Up This Week')}</h2>
        </div>
        <button
          className="dashboard-text-action"
          type="button"
          onClick={() => onNavigate('meal-planner')}
        >
          {t('View Full Plan')} <span aria-hidden="true">→</span>
        </button>
      </div>

      {meals.length === 0 ? (
        <div className="dashboard-empty-state">
          <span className="dashboard-empty-icon">
            <DashboardIcon name="calendar" className="dashboard-icon" />
          </span>
          <h3>{t('No meals planned yet.')}</h3>
          <p>{t('Your weekly plan will show up here once you add a meal.')}</p>
          <button
            className="dashboard-button dashboard-button-secondary"
            type="button"
            onClick={() => onNavigate('meal-planner')}
          >
            {t('Plan Your First Meal')}
          </button>
        </div>
      ) : (
        <ul className="planned-meal-list">
          {meals.map((meal) => (
            <li
              className={`planned-meal${meal.isPast ? ' planned-meal-past' : ''}${
                meal.isToday ? ' planned-meal-today' : ''
              }`}
              key={meal.id}
            >
              {meal.image ? (
                <img className="planned-meal-image" src={meal.image} alt="" loading="lazy" />
              ) : (
                <span className="planned-meal-image planned-meal-image-placeholder" aria-hidden="true">
                  <DashboardIcon name="calendar" className="dashboard-icon" />
                </span>
              )}
              <div className="planned-meal-details">
                <div className="planned-meal-meta">
                  <span className="planned-meal-day">
                    {meal.isToday ? t('Today') : meal.day}
                    {meal.isPast && <span className="visually-hidden"> ({t('past')})</span>}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="planned-meal-type">{t(meal.type)}</span>
                </div>
                <p className="planned-meal-name">{meal.name}</p>
                {(meal.preparationTime != null || meal.servings != null) && (
                  <p className="planned-meal-summary">
                    {meal.preparationTime != null && <span>{meal.preparationTime} {t('min')}</span>}
                    {meal.preparationTime != null && meal.servings != null && <span aria-hidden="true"> · </span>}
                    {meal.servings != null && <span>{meal.servings} {t('servings')}</span>}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function GroceryProgressContent({ weekly }) {
  const { t } = useTranslation();

  if (weekly.total === 0) {
    return (
      <>
        <p className="summary-coming-soon">{t('No groceries needed yet')}</p>
        <p className="summary-note">{t("Add ingredients to this week's meals.")}</p>
      </>
    );
  }

  const percent = Math.round((weekly.purchasedCount / weekly.total) * 100);
  return (
    <>
      <p className="summary-value">{weekly.remaining}</p>
      <p className="summary-note">{weekly.remaining === 0
        ? t('Everything is purchased')
        : `${weekly.remaining} ${t(weekly.remaining === 1 ? 'item' : 'items')} ${t('left to buy')}`}
      </p>
      <span
        className="grocery-progress-track"
        role="progressbar"
        aria-label={t('Grocery items purchased')}
        aria-valuemin={0}
        aria-valuemax={weekly.total}
        aria-valuenow={weekly.purchasedCount}
      >
        <span className="grocery-progress-fill" style={{ width: `${percent}%` }} />
      </span>
      <p className="summary-note">
        {weekly.purchasedCount} {t('of')} {weekly.total} {t('purchased')}
      </p>
    </>
  );
}

// Extra line under a today-prep grocery item. `item.quantity` is what today's
// meals need; `weeklyItem` is the same ingredient totalled across the week.
function getGroceryNote(item, t) {
  const weeklyItem = item.weeklyItem;
  if (item.isCustom) return t('Added by you');
  if (weeklyItem.status === 'needs-more') {
    return t('More needed: {quantity} for the week', { quantity: weeklyItem.quantity });
  }
  if (weeklyItem.quantity && weeklyItem.quantity !== item.quantity) {
    return t('{quantity} needed this week', { quantity: weeklyItem.quantity });
  }
  return '';
}

/** Today's unpurchased groceries plus the cooking steps of the next upcoming meal. */
function TodayPrepCard({
  prep,
  nextMeal,
  purchaseWeekKey,
  onToggleGroceryPurchased,
  onNavigate,
  onViewRecipe,
}) {
  const { t } = useTranslation();
  // Step ticks are local and not saved. DashboardPage keys this component by the
  // next meal's id, so the ticks reset automatically when the next meal changes.
  const [completedSteps, setCompletedSteps] = useState(() =>
    nextMeal?.steps.map(() => false) ?? []
  );

  function toggleStep(index) {
    setCompletedSteps((current) =>
      current.map((completed, stepIndex) =>
        stepIndex === index ? !completed : completed
      )
    );
  }

  return (
    <section className="dashboard-card prep-tasks-card">
      <div className="dashboard-section-heading">
        <div>
          <p className="dashboard-eyebrow">{t('Today')}</p>
          <h2>{t('Prep Tasks')}</h2>
        </div>
        <button
          className="dashboard-text-action"
          type="button"
          onClick={() => onNavigate('grocery-list')}
        >
          {t('Grocery List')} <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="today-prep-section">
        <h3 className="today-prep-heading">{t('Grocery Shopping')}</h3>
        {prep.groceries.length === 0 ? (
          <p className="today-prep-note">
            {prep.mealCount === 0
              ? t('Nothing planned for today.')
              : prep.ingredientCount === 0
                ? t("Today's meals don't list any ingredients yet.")
                : t("Everything for today's meals is purchased.")}
          </p>
        ) : (
          <ul className="today-grocery-list">
            {prep.groceries.map((item) => {
              const note = getGroceryNote(item, t);
              return (
                <li key={item.key}>
                  <label className="today-grocery-item">
                    {/* Always unchecked: getTodayPrep only returns unpurchased items, so ticking
                        marks it purchased for the week and it drops off this list. */}
                    <input
                      type="checkbox"
                      checked={false}
                      aria-label={t('Mark {name} as purchased', { name: item.name })}
                      onChange={() => onToggleGroceryPurchased(purchaseWeekKey, item.weeklyItem)}
                    />
                    <span className="today-grocery-icon" aria-hidden="true">
                      {getFoodIcon(item.name, item.category)}
                    </span>
                    <span>
                      <span className="today-grocery-name">{item.name}</span>
                      {item.quantity && (
                        <span className="today-grocery-quantity"> – {item.quantity}</span>
                      )}
                      {note && <span className="today-grocery-note">{note}</span>}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="today-prep-section cooking-steps-section">
        <div className="cooking-steps-heading">
          <h3 className="today-prep-heading">{t('Cooking Steps')}</h3>
          {nextMeal?.hasRecipe && (
            <button
              className="dashboard-text-action"
              type="button"
              onClick={() => onViewRecipe(nextMeal.recipeId)}
            >
              {t('View Recipe Steps')} <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
        {nextMeal ? (
          <>
            <p className="next-meal-name">
              <span className="next-meal-label">
                {t('Next Meal')} · {nextMeal.day} · {t(nextMeal.category)}
              </span>
              {nextMeal.name}
            </p>
            {nextMeal.steps.length > 0 ? (
              <>
                <p className="cooking-steps-hint">
                  {t('Click a step number to mark it complete.')}
                </p>
                <ol className="planned-meal-steps">
                  {nextMeal.steps.map((step, index) => {
                    const isComplete = completedSteps[index] ?? false;
                    return (
                      <li
                        className={isComplete ? 'complete' : ''}
                        key={`${nextMeal.id}-${index}`}
                      >
                        <button
                          className="planned-meal-step-number"
                          type="button"
                          aria-label={t(
                            isComplete ? 'Mark step {number} incomplete' : 'Mark step {number} complete',
                            { number: index + 1 }
                          )}
                          aria-pressed={isComplete}
                          onClick={() => toggleStep(index)}
                        >
                          {isComplete ? '✓' : index + 1}
                        </button>
                        <span className="planned-meal-step-text">{step}</span>
                      </li>
                    );
                  })}
                </ol>
              </>
            ) : (
              <p className="today-prep-note">{t('No recipe steps available for this meal yet.')}</p>
            )}
          </>
        ) : (
          <p className="today-prep-note">{t('No upcoming meals planned.')}</p>
        )}
      </div>
    </section>
  );
}

function DashboardPage({
  plannedMeals,
  weeklyGroceries,
  recipesById,
  recipeCount,
  todayKey,
  currentHour,
  onToggleGroceryPurchased,
  onNavigate,
  onViewRecipe,
}) {
  const { t, language } = useTranslation();
  // The hour comes from App's once-a-minute clock so the greeting stays current.
  const hour = currentHour;
  const greeting =
    hour >= 5 && hour < 12
      ? t('Good morning!')
      : hour >= 12 && hour < 17
        ? t('Good afternoon!')
        : hour >= 17 && hour < 21
          ? t('Good evening!')
          : t('Good night!');

  const todayPrep = useMemo(
    () => getTodayPrep(plannedMeals, recipesById, weeklyGroceries, todayKey),
    [plannedMeals, recipesById, weeklyGroceries, todayKey]
  );
  // Copy before sorting so the array owned by App's grocery selector isn't mutated.
  // Order is by date, then breakfast/lunch/dinner/snack order.
  const weekMeals = [...weeklyGroceries.weekMeals]
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        MEAL_CATEGORIES.indexOf(a.category) - MEAL_CATEGORIES.indexOf(b.category)
    )
    .map((meal) => ({
      id: meal.id,
      day: getWeekdayName(meal.date, language),
      type: meal.category,
      name: meal.name,
      image: meal.image || recipesById.get(meal.recipeId)?.imageUrl || '',
      preparationTime: meal.preparationTime ?? null,
      servings: meal.servings ?? recipesById.get(meal.recipeId)?.servings ?? null,
      // Date keys are YYYY-MM-DD, so string comparison matches date order.
      isPast: meal.date < todayKey,
      isToday: meal.date === todayKey,
    }));
  // "Next meal" is the earliest meal today or later; past meals today are not
  // excluded because meals have a category but no time of day.
  const nextPlannedMeal = plannedMeals
    .filter((meal) => meal.date >= todayKey)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        MEAL_CATEGORIES.indexOf(a.category) - MEAL_CATEGORIES.indexOf(b.category)
    )[0];
  const nextMealRecipe = nextPlannedMeal && recipesById.get(nextPlannedMeal.recipeId);
  const nextMeal = nextPlannedMeal
    ? {
        ...nextPlannedMeal,
        day:
          nextPlannedMeal.date === todayKey
            ? t('Today')
            : getWeekdayName(nextPlannedMeal.date, language),
        hasRecipe: Boolean(nextMealRecipe),
        steps: nextMealRecipe?.steps ?? [],
      }
    : null;
  // Spoken summary for the grocery card's aria-label (the visible content is GroceryProgressContent).
  const grocerySummary =
    weeklyGroceries.total === 0
      ? t('No groceries needed yet')
      : `${weeklyGroceries.remaining} ${t('of')} ${weeklyGroceries.total} ${t('items')} ${t('left to buy')}`;

  return (
    <div className="app dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">{greeting}</p>
          <h1>{t("Let's make this week easier.")}</h1>
          <p className="dashboard-intro">
            {t('Plan your meals, organize your groceries, and stay on top of prep.')}
          </p>
        </div>
        <button
          className="dashboard-button dashboard-button-primary"
          type="button"
          onClick={() => onNavigate('meal-planner')}
        >
          <DashboardIcon name="calendar" className="dashboard-icon" />
          {t('Plan a Meal')}
        </button>
      </header>

      <section className="dashboard-summary-grid" aria-label={t('Weekly summary')}>
        <SummaryCard
          icon="calendar"
          label="Planned Meals"
          destination="meal-planner"
          hint="View meal plan"
          onNavigate={onNavigate}
        >
          <p className="summary-value">{weekMeals.length}</p>
          <p className="summary-note">{t('Planned this week')}</p>
        </SummaryCard>
        <SummaryCard
          icon="cart"
          label="Grocery Progress"
          destination="grocery-list"
          hint="Open grocery list"
          summary={grocerySummary}
          onNavigate={onNavigate}
        >
          <GroceryProgressContent weekly={weeklyGroceries} />
        </SummaryCard>
        <SummaryCard
          icon="book"
          label="Recipes"
          destination="recipes"
          hint="Browse recipes"
          onNavigate={onNavigate}
        >
          <p className="summary-value">{recipeCount}</p>
          <p className="summary-note">{t('Recipes in your library')}</p>
        </SummaryCard>
      </section>

      <div className="dashboard-content-grid">
        <PlannedMealsCard meals={weekMeals} onNavigate={onNavigate} />
        <div className="dashboard-right-column">
          <TodayPrepCard
            key={nextMeal?.id ?? 'no-next-meal'}
            prep={todayPrep}
            nextMeal={nextMeal}
            purchaseWeekKey={weeklyGroceries.purchaseWeekKey}
            onToggleGroceryPurchased={onToggleGroceryPurchased}
            onNavigate={onNavigate}
            onViewRecipe={onViewRecipe}
          />
        </div>
      </div>

    </div>
  );
}

export default DashboardPage;
