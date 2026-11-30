// Root component. Owns all app state (planned meals, recipes, grocery data,
// preferences, language) and persists it to localStorage through the
// services/ modules. Pages get data + callbacks as props and never touch
// storage directly. Navigation is hash-based (#recipes, #settings, ...).
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import DashboardPage from './components/DashboardPage.jsx';
import MealPlanner from './components/MealPlanner.jsx';
import RecipesPage from './components/RecipesPage.jsx';
import SettingsPage from './components/SettingsPage.jsx';
import Sidebar from './components/Sidebar.jsx';
import { RECIPES } from './data/recipes.js';
import { LanguageProvider } from './i18n/LanguageContext.jsx';
import {
  getWeeklyGroceries,
  indexRecipes,
  pruneFinishedCustomItems,
} from './selectors/grocery.js';
import {
  getCustomItemKey,
  getPurchaseKey,
  loadCustomGroceries,
  loadGroceryPurchases,
  saveCustomGroceries,
  saveGroceryPurchases,
} from './services/groceryStorage.js';
import {
  loadPlannedMeals,
  MEALS_STORAGE_KEY,
  savePlannedMeals,
} from './services/mealPlannerStorage.js';
import {
  loadUserRecipes,
  saveUserRecipes,
  USER_RECIPES_STORAGE_KEY,
} from './services/recipeStorage.js';
import { loadPreferences, savePreferences } from './services/preferencesStorage.js';
import { toDateKey } from './utils/dates.js';
import { moveMeal } from './utils/moveMeal.js';
import { loadLanguage, saveLanguage } from './services/languageStorage.js';

import GroceryList from './components/GroceryList.jsx';

// Lazy initial state for useState. A corrupt localStorage value shouldn't crash
// the app, so the error is captured and shown on the page instead.
function readInitialPlannedMeals() {
  try {
    return { meals: loadPlannedMeals(), error: '' };
  } catch (error) {
    return { meals: [], error: error.message };
  }
}

// Built-in RECIPES are bundled with the app; only user-created recipes are
// stored. `recipes` is the combined list the pages actually display.
function readInitialRecipeState() {
  try {
    const userRecipes = loadUserRecipes();
    return {
      userRecipes,
      recipes: [...RECIPES, ...userRecipes],
      error: '',
    };
  } catch (error) {
    return { userRecipes: [], recipes: RECIPES, error: error.message };
  }
}

// Valid hash values; anything else falls back to the dashboard.
const PAGES = ['dashboard', 'meal-planner', 'recipes', 'grocery-list', 'settings'];

function getPageFromHash() {
  // The URL hash (#recipes) is the source of truth for the current page, so
  // refresh, bookmarks, and the back/forward buttons all work.
  const page = window.location.hash.slice(1);
  return PAGES.includes(page) ? page : 'dashboard';
}

function useClock() {
  // Re-check the time each minute so "today" rolls over at midnight and the
  // greeting changes with the time of day. Both are primitives, so React only
  // re-renders when one of them actually changes.
  const [todayKey, setTodayKey] = useState(() => toDateKey(new Date()));
  const [currentHour, setCurrentHour] = useState(() => new Date().getHours());

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTodayKey(toDateKey(now));
      setCurrentHour(now.getHours());
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  return { todayKey, currentHour };
}

function App() {
  const [activePage, setActivePage] = useState(getPageFromHash);
  const [plannedMealState, setPlannedMealState] = useState(readInitialPlannedMeals);
  const { meals: plannedMeals, error: mealStorageError } = plannedMealState;
  const [recipeState, setRecipeState] = useState(readInitialRecipeState);
  const {
    recipes,
    userRecipes,
    error: recipeStorageError,
  } = recipeState;
  // Lookup map so grocery/dashboard code can find a meal's recipe by id quickly.
  const recipesById = useMemo(() => indexRecipes(recipes), [recipes]);
  const [language, setLanguage] = useState(loadLanguage);
  const [languageError, setLanguageError] = useState('');
  const [preferenceError, setPreferenceError] = useState('');
  // Grocery purchase status; grocery items themselves are derived, not stored.
  const [groceryPurchases, setGroceryPurchases] = useState(loadGroceryPurchases);
  // Items the user added to the grocery list by hand; these are stored.
  const [customGroceries, setCustomGroceries] = useState(loadCustomGroceries);
  const [customGroceryError, setCustomGroceryError] = useState('');
  // App-wide preferences, including the calendar start day and theme.
  const [preferences, setPreferences] = useState(loadPreferences);
  const { todayKey, currentHour } = useClock();

  // Set on <html> because styles.css defines the font variable on
  // :root[data-font-family]. Layout effect avoids a flash of the default font.
  useLayoutEffect(() => {
    document.documentElement.dataset.fontFamily = preferences.fontFamily;
  }, [preferences.fontFamily]);

  // Recomputed every render from planned meals + purchases; the grocery list
  // itself is never stored, so it can't get out of sync with the plan.
  const weeklyGroceries = getWeeklyGroceries(
    plannedMeals,
    recipesById,
    groceryPurchases,
    todayKey,
    preferences.firstDayOfWeek,
    customGroceries
  );
  const currentPurchaseWeekKey = weeklyGroceries.purchaseWeekKey;

  // When a new week starts, remove custom items that were bought last week.
  useEffect(() => {
    const pruned = pruneFinishedCustomItems(
      customGroceries,
      groceryPurchases,
      currentPurchaseWeekKey
    );
    // Same array back means nothing to prune; bailing out here also stops the
    // effect from looping on its own state updates.
    if (pruned.customItems === customGroceries) return;
    try {
      saveCustomGroceries(pruned.customItems);
      saveGroceryPurchases(pruned.purchases);
      setCustomGroceries(pruned.customItems);
      setGroceryPurchases(pruned.purchases);
    } catch (error) {
      setCustomGroceryError(error.message);
    }
  }, [customGroceries, groceryPurchases, currentPurchaseWeekKey]);

  // One-shot cross-page "requests" (e.g. Recipes -> "Add to plan" opens the
  // planner's modal). The random requestId lets the receiving page tell a new
  // request apart from one it already handled, even for the same recipe.
  const [addToPlanRequest, setAddToPlanRequest] = useState(null);
  const [recipeViewRequest, setRecipeViewRequest] = useState(null);

  // Keeps multiple open tabs in sync: the browser fires 'storage' in *other*
  // tabs when localStorage changes. event.key is null when storage was cleared.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === null || event.key === MEALS_STORAGE_KEY) {
        try {
          setPlannedMealState({ meals: loadPlannedMeals(), error: '' });
        } catch (error) {
          setPlannedMealState({ meals: [], error: error.message });
        }
      }
      if (event.key === null || event.key === USER_RECIPES_STORAGE_KEY) {
        try {
          const nextUserRecipes = loadUserRecipes();
          setRecipeState({
            userRecipes: nextUserRecipes,
            recipes: [...RECIPES, ...nextUserRecipes],
            error: '',
          });
        } catch (error) {
          setRecipeState((current) => ({ ...current, error: error.message }));
        }
      }
      setGroceryPurchases(loadGroceryPurchases());
      setCustomGroceries(loadCustomGroceries());
      setPreferences(loadPreferences());
      setPreferenceError('');
      setLanguage(loadLanguage());
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    function handleHashChange() {
      setActivePage(getPageFromHash());
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = useCallback((page) => {
    // Setting the same hash fires no hashchange event, so update state directly.
    if (window.location.hash === `#${page}`) {
      setActivePage(page);
      return;
    }
    // Adds a history entry; the hashchange listener updates the page.
    window.location.hash = page;
  }, []);

  // Adds (no id) or updates (has id) a meal. Each date + category slot holds at
  // most one meal, so a clash returns the occupying meal for the UI to show.
  // Handlers return { ok, ... } instead of throwing so callers can show errors.
  const handleSavePlannedMeal = useCallback((mealData) => {
    const occupiedMeal = plannedMeals.find(
      (meal) =>
        meal.id !== mealData.id &&
        meal.date === mealData.date &&
        meal.category === mealData.category
    );
    if (occupiedMeal) return { ok: false, occupiedMeal };

    const savedMeal = mealData.id
      ? mealData
      : { ...mealData, id: crypto.randomUUID() };
    const updatedMeals = mealData.id
      ? plannedMeals.map((meal) => (meal.id === mealData.id ? savedMeal : meal))
      : [...plannedMeals, savedMeal];

    try {
      savePlannedMeals(updatedMeals);
      setPlannedMealState({ meals: updatedMeals, error: '' });
      return { ok: true, meal: savedMeal };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }, [plannedMeals]);

  // Moves a meal to another day/category. If that slot is taken, the two
  // meals swap places so nothing is lost.
  const handleMovePlannedMeal = useCallback((mealId, date, category) => {
    const updatedMeals = moveMeal(plannedMeals, mealId, date, category);
    if (!updatedMeals) return { ok: false, error: 'Meal not found.' };
    // Dropped back onto its own slot; nothing to save.
    if (updatedMeals === plannedMeals) return { ok: true };

    try {
      savePlannedMeals(updatedMeals);
      setPlannedMealState({ meals: updatedMeals, error: '' });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }, [plannedMeals]);

  const handleAddToPlan = useCallback((recipeId, servings) => {
    setAddToPlanRequest({
      recipeId,
      servings,
      requestId: crypto.randomUUID(),
    });
    handleNavigate('meal-planner');
  }, [handleNavigate]);

  const handleViewRecipeSteps = useCallback((recipeId) => {
    setRecipeViewRequest({
      recipeId,
      requestId: crypto.randomUUID(),
    });
    handleNavigate('recipes');
  }, [handleNavigate]);

  const handleSaveRecipe = useCallback((recipeData) => {
    // If stored recipes failed to load, saving now would overwrite them with
    // only the new one, so refuse instead.
    if (recipeStorageError) {
      return { ok: false, error: recipeStorageError };
    }

    const recipe = { id: crypto.randomUUID(), ...recipeData };
    const updatedUserRecipes = [...userRecipes, recipe];
    try {
      saveUserRecipes(updatedUserRecipes);
      setRecipeState({
        userRecipes: updatedUserRecipes,
        recipes: [...RECIPES, ...updatedUserRecipes],
        error: '',
      });
      return { ok: true, recipe };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }, [recipeStorageError, userRecipes]);

  // Only clear the request if it's still the one that was handled; a newer
  // request may have arrived in the meantime.
  const handleAddToPlanRequestHandled = useCallback((requestId) => {
    setAddToPlanRequest((current) =>
      current?.requestId === requestId ? null : current
    );
  }, []);

  function handleRemovePlannedMeal(id) {
    const updatedMeals = plannedMeals.filter((meal) => meal.id !== id);
    try {
      savePlannedMeals(updatedMeals);
      setPlannedMealState({ meals: updatedMeals, error: '' });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  function handleLanguageChange(nextLanguage) {
    try {
      saveLanguage(nextLanguage);
      setLanguage(nextLanguage);
      setLanguageError('');
    } catch (error) {
      setLanguageError(error.message);
    }
  }

  // Purchases are keyed per week + item, so checking something off this week
  // doesn't mark it bought next week too.
  function handleToggleGroceryPurchased(weekStart, item) {
    const key = getPurchaseKey(weekStart, item.key);
    const updatedPurchases = { ...groceryPurchases };

    if (item.status === 'purchased') {
      delete updatedPurchases[key];
    } else {
      // Record the requirement covered now, so needing more later is detected.
      updatedPurchases[key] = {
        totals: item.totals,
        quantity: item.quantity,
        purchasedAt: new Date().toISOString(),
      };
    }

    setGroceryPurchases(updatedPurchases);
    saveGroceryPurchases(updatedPurchases);
  }

  function persistCustomGroceries(nextItems) {
    try {
      saveCustomGroceries(nextItems);
      setCustomGroceries(nextItems);
      setCustomGroceryError('');
    } catch (error) {
      setCustomGroceryError(error.message);
    }
  }

  function handleAddCustomGrocery({ name, quantity }) {
    persistCustomGroceries([
      ...customGroceries,
      {
        id: crypto.randomUUID(),
        name,
        quantity,
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  function handleUpdateCustomGrocery(id, { name, quantity }) {
    persistCustomGroceries(
      customGroceries.map((item) => (item.id === id ? { ...item, name, quantity } : item))
    );
  }

  function handleDeleteCustomGrocery(id) {
    persistCustomGroceries(customGroceries.filter((item) => item.id !== id));
    // Drop the deleted item's checkmarks from every week.
    // Purchase keys look like "<week>|<itemKey>", hence the suffix match.
    const itemSuffix = `|${getCustomItemKey(id)}`;
    const remainingPurchases = Object.fromEntries(
      Object.entries(groceryPurchases).filter(([key]) => !key.endsWith(itemSuffix))
    );
    if (Object.keys(remainingPurchases).length !== Object.keys(groceryPurchases).length) {
      setGroceryPurchases(remainingPurchases);
      saveGroceryPurchases(remainingPurchases);
    }
  }

  // Shared by the specific setters below; merges a partial update into prefs.
  function handlePreferenceChange(updates) {
    const updatedPreferences = { ...preferences, ...updates };
    try {
      savePreferences(updatedPreferences);
      setPreferences(updatedPreferences);
      setPreferenceError('');
    } catch (error) {
      setPreferenceError(error.message);
    }
  }

  function handleFirstDayOfWeekChange(firstDayOfWeek) {
    // Only the layout of weekly views changes; meal dates are untouched.
    handlePreferenceChange({ firstDayOfWeek });
  }

  function handleThemeChange(theme) {
    handlePreferenceChange({ theme });
  }

  function handleFontFamilyChange(fontFamily) {
    handlePreferenceChange({ fontFamily });
  }

  return (
    <LanguageProvider language={language}>
      {/* data-theme switches styling via .app-shell[data-theme=...] rules in styles.css. */}
      <div className="app-shell" data-theme={preferences.theme}>
        <Sidebar activePage={activePage} onNavigate={handleNavigate} />
        <main className="main-content">
        {/* Every page stays mounted and is just hidden, so in-progress state
            (open modals, form input, scroll) survives switching pages. */}
        <div className="page-panel" hidden={activePage !== 'dashboard'}>
          <DashboardPage
            plannedMeals={plannedMeals}
            weeklyGroceries={weeklyGroceries}
            recipesById={recipesById}
            recipeCount={recipes.length}
            todayKey={todayKey}
            currentHour={currentHour}
            onToggleGroceryPurchased={handleToggleGroceryPurchased}
            onNavigate={handleNavigate}
            onViewRecipe={handleViewRecipeSteps}
          />
        </div>
        <div className="page-panel" hidden={activePage !== 'meal-planner'}>
          <MealPlanner
            meals={plannedMeals}
            recipes={recipes}
            storageError={mealStorageError}
            onSaveMeal={handleSavePlannedMeal}
            onRemoveMeal={handleRemovePlannedMeal}
            onMoveMeal={handleMovePlannedMeal}
            firstDayOfWeek={preferences.firstDayOfWeek}
            addToPlanRequest={addToPlanRequest}
            onAddToPlanRequestHandled={handleAddToPlanRequestHandled}
            onNavigate={handleNavigate}
          />
        </div>
        <div className="page-panel" hidden={activePage !== 'recipes'}>
          <RecipesPage
            recipes={recipes}
            plannedMeals={plannedMeals}
            recipeStorageError={recipeStorageError}
            recipeViewRequest={recipeViewRequest}
            isActive={activePage === 'recipes'}
            onAddToPlan={handleAddToPlan}
            onSaveRecipe={handleSaveRecipe}
          />
        </div>
        <div className="page-panel" hidden={activePage !== 'grocery-list'}>
          <GroceryList
            groups={weeklyGroceries.groups}
            purchaseWeekKey={weeklyGroceries.purchaseWeekKey}
            total={weeklyGroceries.total}
            purchasedCount={weeklyGroceries.purchasedCount}
            remaining={weeklyGroceries.remaining}
            onTogglePurchased={handleToggleGroceryPurchased}
            customItems={customGroceries}
            customItemError={customGroceryError}
            onAddCustomItem={handleAddCustomGrocery}
            onUpdateCustomItem={handleUpdateCustomGrocery}
            onDeleteCustomItem={handleDeleteCustomGrocery}
          />
        </div>
        <div className="page-panel" hidden={activePage !== 'settings'}>
          <SettingsPage
            language={language}
            languageError={languageError}
            onLanguageChange={handleLanguageChange}
            fontFamily={preferences.fontFamily}
            onFontFamilyChange={handleFontFamilyChange}
            theme={preferences.theme}
            onThemeChange={handleThemeChange}
            preferenceError={preferenceError}
            firstDayOfWeek={preferences.firstDayOfWeek}
            onFirstDayOfWeekChange={handleFirstDayOfWeekChange}
          />
        </div>
        </main>
      </div>
    </LanguageProvider>
  );
}

export default App;