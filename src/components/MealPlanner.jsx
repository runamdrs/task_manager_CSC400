// Weekly meal planner page: a 7-day grid with one slot per meal category.
// Handles week navigation, add/edit (via MealFormModal), remove confirmation
// and drag-and-drop moves. It holds only UI state; the meals themselves live
// in App.jsx and are changed through the onSaveMeal/onRemoveMeal/onMoveMeal props.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MealFormModal from './MealFormModal.jsx';
import { MEAL_CATEGORIES } from '../constants/mealCategories.js';
import {
  fromDateKey,
  getWeekDateKeys,
  shiftDateKey,
  toDateKey,
} from '../utils/dates.js';
import { LOCALES } from '../i18n/translations.js';
import { useTranslation } from '../i18n/useTranslation.js';

// Toolbar label; repeats the month/year only when the week crosses one.
function formatWeekRange(start, end, locale) {
  const startMonth = start.toLocaleDateString(locale, { month: 'long' });
  const endMonth = end.toLocaleDateString(locale, { month: 'long' });
  const startDay = start.getDate();
  const endDay = end.getDate();
  const year = end.getFullYear();

  if (start.getFullYear() !== year) {
    return `${startMonth} ${startDay}, ${start.getFullYear()} – ${endMonth} ${endDay}, ${year}`;
  }
  if (start.getMonth() !== end.getMonth()) {
    return `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${year}`;
  }
  return `${startMonth} ${startDay}–${endDay}, ${year}`;
}

function getWeekDates(dateKey, firstDayOfWeek, locale) {
  return getWeekDateKeys(dateKey, firstDayOfWeek).map((weekDateKey) => ({
    weekday: fromDateKey(weekDateKey).toLocaleDateString(locale, { weekday: 'long' }),
    date: fromDateKey(weekDateKey),
    dateKey: weekDateKey,
  }));
}

// Inline SVG icons for this page. Unknown names fall through to the trash icon.
function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (name === 'plus') {
    return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
  }
  if (name === 'cart') {
    return <svg {...common}><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 8H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>;
  }
  if (name === 'calendar') {
    return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
  }
  if (name === 'clock') {
    return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
  }
  if (name === 'left') {
    return <svg {...common}><path d="m15 18-6-6 6-6" /></svg>;
  }
  if (name === 'right') {
    return <svg {...common}><path d="m9 18 6-6-6-6" /></svg>;
  }
  if (name === 'food') {
    return <svg {...common}><path d="M4 13h16a8 8 0 0 1-16 0Z" /><path d="M12 5v3M7 7l2 2M17 7l-2 2" /></svg>;
  }
  if (name === 'edit') {
    return <svg {...common}><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></svg>;
  }
  return <svg {...common}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></svg>;
}

function MealCard({ meal, isDragging, onEdit, onRemove, onDragStart, onDragEnd }) {
  const { t } = useTranslation();

  return (
    <article
      className={`mp-meal-card${isDragging ? ' is-dragging' : ''}`}
      draggable
      title={t('Drag to move this meal')}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        // Some browsers (Firefox) won't start a drag without data set.
        event.dataTransfer.setData('text/plain', meal.id);
        onDragStart(meal);
      }}
      onDragEnd={onDragEnd}
    >
      {meal.image ? (
        <img className="mp-meal-image" src={meal.image} alt="" draggable={false} />
      ) : (
        <div className="mp-meal-image mp-meal-image-placeholder" aria-hidden="true">
          <Icon name="food" size={27} />
        </div>
      )}
      <h4 className="mp-meal-name">{meal.name}</h4>
      <p className="mp-meal-time">
        <Icon name="clock" size={14} />
        <span>{meal.preparationTime} {t('min')}</span>
        {meal.servings != null && (
          <span>
            {' · '}
            {meal.servings} {t(meal.servings === 1 ? 'serving' : 'servings')}
          </span>
        )}
        {meal.caloriesPerServing != null && (
          <span>
            {' · '}
            {t('{calories} kcal / serving', { calories: meal.caloriesPerServing })}
          </span>
        )}
      </p>
      <div className="mp-meal-actions">
        <button type="button" className="mp-edit-button" onClick={() => onEdit(meal)}>
          <Icon name="edit" size={13} />
          {t('Edit')}
        </button>
        <button type="button" className="mp-remove-button" onClick={() => onRemove(meal)}>
          <Icon name="remove" size={13} />
          {t('Remove')}
        </button>
      </div>
    </article>
  );
}

function MealPlanner({
  meals,
  recipes,
  storageError,
  onSaveMeal,
  onRemoveMeal,
  onMoveMeal,
  firstDayOfWeek,
  addToPlanRequest,
  onAddToPlanRequestHandled,
  onNavigate,
}) {
  const { t, language } = useTranslation();
  const locale = LOCALES[language] ?? LOCALES.en;
  // Any date inside the week being shown; the week is derived from it.
  const [viewedDateKey, setViewedDateKey] = useState(() => toDateKey(new Date()));
  const [weekPickerOpen, setWeekPickerOpen] = useState(false);
  // null = modal closed. Otherwise the props for MealFormModal (meal to edit,
  // prefilled slot/recipe, and any slot conflict to warn about).
  const [modalState, setModalState] = useState(null);
  const [mealToRemove, setMealToRemove] = useState(null);
  const [actionError, setActionError] = useState('');
  // Id of the last add-to-plan request acted on, so it isn't opened twice
  // (e.g. when the effect re-runs or Strict Mode double-invokes it).
  const handledAddToPlanRequest = useRef(null);
  // Drag-and-drop: the meal being dragged and the slot it's hovering over.
  const [draggedMeal, setDraggedMeal] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);

  const weekDates = useMemo(
    () => getWeekDates(viewedDateKey, firstDayOfWeek, locale),
    [viewedDateKey, firstDayOfWeek, locale]
  );
  const weekStart = weekDates[0].date;
  const weekEnd = weekDates[6].date;
  const visibleMeals = useMemo(() => {
    const dateKeys = new Set(weekDates.map(({ dateKey }) => dateKey));
    return meals.filter((meal) => dateKeys.has(meal.date));
  }, [meals, weekDates]);
  // "YYYY-MM-DD:Category" -> meal, for quick lookup while rendering the grid.
  const mealBySlot = useMemo(() => {
    const slots = new Map();
    visibleMeals.forEach((meal) => slots.set(`${meal.date}:${meal.category}`, meal));
    return slots;
  }, [visibleMeals]);

  function openAddMeal(date = toDateKey(weekStart), category = 'Breakfast') {
    setActionError('');
    setModalState({
      meal: null,
      initialDate: date,
      initialCategory: category,
      occupiedMeal: null,
    });
  }

  function openEditMeal(meal) {
    setActionError('');
    setModalState({
      meal,
      initialDate: meal.date,
      initialCategory: meal.category,
      occupiedMeal: null,
    });
  }

  // Checks for a slot clash here first so the modal can show the conflict;
  // App repeats the check as the final authority before saving.
  const handleSaveMeal = useCallback((mealData) => {
    const occupiedMeal = meals.find(
      (meal) =>
        meal.id !== mealData.id &&
        meal.date === mealData.date &&
        meal.category === mealData.category
    );

    if (occupiedMeal) {
      setModalState((current) =>
        current ? { ...current, occupiedMeal } : current
      );
      return { ok: false, occupiedMeal };
    }

    const result = onSaveMeal(mealData);
    if (!result.ok && result.occupiedMeal) {
      setModalState((current) =>
        current ? { ...current, occupiedMeal: result.occupiedMeal } : current
      );
      return result;
    }
    if (result.ok) {
      setActionError('');
      // Jump to the saved meal's week so the user can see it.
      setViewedDateKey(mealData.date);
      setModalState(null);
    }
    return result;
  }, [meals, onSaveMeal]);

  // Opens the add-meal modal prefilled with a recipe when the Recipes page
  // sends an "Add to plan" request through App.
  useEffect(() => {
    if (
      !addToPlanRequest ||
      handledAddToPlanRequest.current === addToPlanRequest.requestId
    ) {
      return;
    }

    handledAddToPlanRequest.current = addToPlanRequest.requestId;
    const recipe = recipes.find((item) => item.id === addToPlanRequest.recipeId);
    if (!recipe) {
      setActionError(t('Selected recipe could not be found.'));
      onAddToPlanRequestHandled(addToPlanRequest.requestId);
      return;
    }

    setActionError('');
    setModalState({
      meal: null,
      initialDate: toDateKey(new Date()),
      // Left blank so the user picks the meal category in the form.
      initialCategory: '',
      initialRecipe: recipe,
      initialServings: addToPlanRequest.servings,
      occupiedMeal: null,
    });
    onAddToPlanRequestHandled(addToPlanRequest.requestId);
  }, [addToPlanRequest, onAddToPlanRequestHandled, recipes, t]);

  function handleRemoveMeal(meal) {
    setMealToRemove(meal);
  }

  function confirmRemoveMeal() {
    const result = onRemoveMeal(mealToRemove.id);
    if (result.ok) {
      setActionError('');
      setMealToRemove(null);
    } else {
      setActionError(t('Meal could not be removed: {error}', { error: result.error }));
    }
  }

  function endDrag() {
    setDraggedMeal(null);
    setDropTarget(null);
  }

  function handleSlotDragOver(event, slotKey) {
    if (!draggedMeal) return;
    // preventDefault is what marks this slot as a valid drop target.
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dropTarget !== slotKey) setDropTarget(slotKey);
  }

  function handleSlotDragLeave(event, slotKey) {
    // Ignore leave events fired when moving between children of the slot.
    if (event.currentTarget.contains(event.relatedTarget)) return;
    if (dropTarget === slotKey) setDropTarget(null);
  }

  function handleSlotDrop(event, dateKey, category) {
    event.preventDefault();
    // Prefer state; fall back to the drag payload if state was already cleared.
    const mealId = draggedMeal?.id ?? event.dataTransfer.getData('text/plain');
    endDrag();
    if (!mealId) return;
    const result = onMoveMeal(mealId, dateKey, category);
    if (result.ok) {
      setActionError('');
    } else {
      setActionError(t('Meal could not be moved: {error}', { error: result.error }));
    }
  }

  function changeWeek(dateKey) {
    if (!dateKey) return;
    setViewedDateKey(dateKey);
    setWeekPickerOpen(false);
  }

  return (
    <section className="app meal-planner-page meal-planner" aria-labelledby="mp-heading">
      <header className="mp-page-header">
        <div className="mp-heading-copy">
          <p className="mp-eyebrow">{t('02 — WEEKLY PLAN')}</p>
              <h2 id="mp-heading" className="mp-page-title">{t('Meal Planner')}</h2>
              <p className="mp-subtitle">{t('Build a weekly plan that works for you.')}</p>
        </div>
        <div className="mp-header-actions">
          <button type="button" className="mp-button mp-button-secondary" onClick={() => onNavigate('grocery-list')}>
            <Icon name="cart" />
            {t('Grocery List')}
          </button>
          <button type="button" className="mp-button mp-button-primary" onClick={() => openAddMeal()}>
            <Icon name="plus" />
            {t('Add Meal')}
          </button>
        </div>
      </header>

      <div className="mp-week-toolbar">
        <div className="mp-week-arrows" aria-label={t('Change week')}>
          <button
            type="button"
            className="mp-icon-button"
            aria-label={t('Previous week')}
            onClick={() => setViewedDateKey((current) => shiftDateKey(current, -7))}
          >
            <Icon name="left" />
          </button>
          <button
            type="button"
            className="mp-icon-button"
            aria-label={t('Next week')}
            onClick={() => setViewedDateKey((current) => shiftDateKey(current, 7))}
          >
            <Icon name="right" />
          </button>
        </div>

        <div className="mp-week-picker-wrap">
          <Icon name="calendar" />
          <span className="mp-week-range">{formatWeekRange(weekStart, weekEnd, locale)}</span>
          <button
            type="button"
            className="mp-change-week"
            aria-expanded={weekPickerOpen}
            onClick={() => setWeekPickerOpen((open) => !open)}
          >
            {t('CHANGE WEEK')}
          </button>
          {weekPickerOpen && (
            <div className="mp-week-picker">
              <label htmlFor="mp-week-date">{t('Choose any date in the week')}</label>
              <input
                id="mp-week-date"
                type="date"
                value={toDateKey(weekStart)}
                onChange={(event) => changeWeek(event.target.value)}
              />
            </div>
          )}
        </div>

        <p className="mp-meal-count">
          <strong>{visibleMeals.length}</strong> {t(visibleMeals.length === 1 ? 'meal' : 'meals')} {t('planned')}
        </p>
      </div>

      {(storageError || actionError) && (
        <p className="mp-error" role="alert">
          {storageError
            ? t('Saved meals could not be loaded: {error}', { error: storageError })
            : actionError}
        </p>
      )}

      <div className="mp-calendar-scroll" aria-label={t('Weekly meal calendar')}>
        <div className="mp-calendar-grid">
          {weekDates.map(({ weekday, date, dateKey }) => (
            <section className="mp-day-column" key={dateKey} aria-label={`${weekday}, ${dateKey}`}>
              <header className="mp-day-header">
                <span className="mp-day-name">{weekday.slice(0, 3)}</span>
                <time className="mp-day-date" dateTime={dateKey}>
                  {date.toLocaleDateString(locale, { month: 'short' })} {date.getDate()}
                </time>
              </header>
              <div className="mp-day-meals">
                {MEAL_CATEGORIES.map((category) => {
                  const slotKey = `${dateKey}:${category}`;
                  const meal = mealBySlot.get(slotKey);
                  // Don't highlight the slot the dragged meal is already in.
                  const isDropTarget =
                    dropTarget === slotKey && draggedMeal && draggedMeal.id !== meal?.id;
                  return (
                    <section
                      className={`mp-meal-slot${isDropTarget ? ' is-drop-target' : ''}${
                        isDropTarget && meal ? ' is-swap-target' : ''
                      }`}
                      key={category}
                      aria-label={t(category)}
                      onDragOver={(event) => handleSlotDragOver(event, slotKey)}
                      onDragLeave={(event) => handleSlotDragLeave(event, slotKey)}
                      onDrop={(event) => handleSlotDrop(event, dateKey, category)}
                    >
                      <h3 className="mp-category-label">{t(category)}</h3>
                      {isDropTarget && meal && (
                        <span className="mp-swap-hint" aria-hidden="true">{t('Swap')}</span>
                      )}
                      {meal ? (
                        <MealCard
                          meal={meal}
                          isDragging={draggedMeal?.id === meal.id}
                          onEdit={openEditMeal}
                          onRemove={handleRemoveMeal}
                          onDragStart={setDraggedMeal}
                          onDragEnd={endDrag}
                        />
                      ) : (
                        <button
                          type="button"
                          className="mp-empty-slot"
                          aria-label={t('Add {category} for {weekday}, {date}', {
                            category: t(category).toLowerCase(),
                            weekday,
                            date: dateKey,
                          })}
                          onClick={() => openAddMeal(dateKey, category)}
                        >
                          <Icon name="plus" size={17} />
                          <span>{t('Add meal')}</span>
                        </button>
                      )}
                    </section>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* The key remounts the modal for a different meal/slot, so its form
          state is re-initialised instead of carrying over. */}
      {modalState && (
        <MealFormModal
          key={modalState.meal?.id ?? `${modalState.initialDate}:${modalState.initialCategory}`}
          meal={modalState.meal}
          initialDate={modalState.initialDate}
          initialCategory={modalState.initialCategory}
          initialRecipe={modalState.initialRecipe}
          initialServings={modalState.initialServings}
          occupiedMeal={modalState.occupiedMeal}
          recipes={recipes}
          onClose={() => setModalState(null)}
          onSave={handleSaveMeal}
          onEditOccupied={openEditMeal}
        />
      )}

      {mealToRemove && (
        <div className="mp-modal-backdrop">
          <section
            className="mp-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="mp-confirm-title"
            aria-describedby="mp-confirm-description"
          >
            <p className="mp-eyebrow">{t('REMOVE FROM YOUR PLAN')}</p>
            <h2 id="mp-confirm-title">{t('Remove this meal?')}</h2>
            <p id="mp-confirm-description">
              {t('“{name}” will be removed from your weekly plan.', { name: mealToRemove.name })}
            </p>
            <div className="mp-modal-actions">
              <button
                type="button"
                className="mp-button mp-button-secondary"
                onClick={() => setMealToRemove(null)}
                autoFocus
              >
                {t('Keep Meal')}
              </button>
              <button
                type="button"
                className="mp-button mp-confirm-remove"
                onClick={confirmRemoveMeal}
              >
                {t('Remove Meal')}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export default MealPlanner;
