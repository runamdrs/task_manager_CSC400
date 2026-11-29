import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import DashboardPage from './components/DashboardPage.jsx';
import MealPlanner from './components/MealPlanner.jsx';
import RecipesPage from './components/RecipesPage.jsx';
import SettingsPage from './components/SettingsPage.jsx';
import Sidebar from './components/Sidebar.jsx';
import { RECIPES } from './data/recipes.js';
import { LanguageProvider } from './i18n/LanguageContext.jsx';
import { getWeeklyGroceries, indexRecipes } from './selectors/grocery.js';
import {
  getPurchaseKey,
  loadGroceryPurchases,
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
// Import the browser-storage helpers used to persist tasks between visits.
import { loadTasks, saveTasks } from './services/taskStorage.js';
import { loadLanguage, saveLanguage } from './services/languageStorage.js';
import { translate } from './i18n/translations.js';

import GroceryList from './components/GroceryList.jsx';


// Provide starter data when the browser has no saved tasks yet.
const SAMPLE_TASKS = [
  {
    id: crypto.randomUUID(),
    title: 'Buy groceries',
    description: 'Milk, eggs, bread, and coffee.',
    dueDate: '2026-07-20',
    priority: 'medium',
    completed: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'Finish project report',
    description: 'Write the summary section and proofread.',
    dueDate: '2026-07-18',
    priority: 'high',
    completed: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'Call the dentist',
    description: 'Schedule a cleaning appointment.',
    dueDate: '2026-07-25',
    priority: 'low',
    completed: true,
  },
];

function getInitialTasks() {
  // Read saved tasks before the first render.
  const stored = loadTasks();

  // Seed storage only for a first-time visitor.
  if (stored === null) {
    saveTasks(SAMPLE_TASKS);
    return SAMPLE_TASKS;
  }

  return stored;
}

function readInitialPlannedMeals() {
  try {
    return { meals: loadPlannedMeals(), error: '' };
  } catch (error) {
    return { meals: [], error: error.message };
  }
}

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
  const recipesById = useMemo(() => indexRecipes(recipes), [recipes]);
  const [language, setLanguage] = useState(loadLanguage);
  const [languageError, setLanguageError] = useState('');
  const [preferenceError, setPreferenceError] = useState('');
  // Grocery purchase status; grocery items themselves are derived, not stored.
  const [groceryPurchases, setGroceryPurchases] = useState(loadGroceryPurchases);
  // App-wide preferences, including the calendar start day and theme.
  const [preferences, setPreferences] = useState(loadPreferences);
  const { todayKey, currentHour } = useClock();

  useLayoutEffect(() => {
    document.documentElement.dataset.fontFamily = preferences.fontFamily;
  }, [preferences.fontFamily]);
  // Keep the complete task collection in component state.

  const weeklyGroceries = getWeeklyGroceries(
    plannedMeals,
    recipesById,
    groceryPurchases,
    todayKey,
    preferences.firstDayOfWeek
  );
  const [tasks, setTasks] = useState(getInitialTasks);
  // Keep the selected completion filter in UI state only.
  const [taskFilter, setTaskFilter] = useState('all');
  // Track the task currently being edited, or null while adding a task.
  const [editingTask, setEditingTask] = useState(null);
  const [addToPlanRequest, setAddToPlanRequest] = useState(null);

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
    if (window.location.hash === `#${page}`) {
      setActivePage(page);
      return;
    }
    // Adds a history entry; the hashchange listener updates the page.
    window.location.hash = page;
  }, []);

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

  const handleAddToPlan = useCallback((recipeId) => {
    setAddToPlanRequest({
      recipeId,
      requestId: crypto.randomUUID(),
    });
    handleNavigate('meal-planner');
  }, [handleNavigate]);

  const handleSaveRecipe = useCallback((recipeData) => {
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

  function handleSave(taskData) {
    let updatedTasks;

    if (editingTask) {
      updatedTasks = tasks.map((task) =>
        task.id === editingTask.id
          ? {
              ...task,
              title: taskData.title,
              description: taskData.description,
              dueDate: taskData.dueDate,
              priority: taskData.priority,
              taskType: taskData.taskType,
            }
          : task
      );

      setEditingTask(null);
    } else {
      const newTask = {
        id: crypto.randomUUID(),
        title: taskData.title,
        description: taskData.description,
        dueDate: taskData.dueDate,
        priority: taskData.priority,
        taskType: taskData.taskType,
        completed: false,
      };

      updatedTasks = [...tasks, newTask];
    }

    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  }


  function handleEdit(task) {
    setEditingTask(task);
  }


  function handleCancelEdit() {
    setEditingTask(null);
  }

  function handleDelete(id, confirmationText) {
    const confirmed = window.confirm(
      confirmationText ?? translate(language, 'Are you sure you want to delete this task?')
    );

    if (!confirmed) {
      return;
    }

    const updatedTasks = tasks.filter((task) => task.id !== id);

    setTasks(updatedTasks);
    saveTasks(updatedTasks);

    if (editingTask && editingTask.id === id) {
      setEditingTask(null);
    }
  }


  function handleToggleComplete(id) {
    const updatedTasks = tasks.map((task) =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    );

    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  }

  return (
    <LanguageProvider language={language}>
      <div className="app-shell" data-theme={preferences.theme}>
        <Sidebar activePage={activePage} onNavigate={handleNavigate} />
        <main className="main-content">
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
            tasks={tasks}
            taskFilter={taskFilter}
            onTaskFilterChange={setTaskFilter}
            onSave={handleSave}
            editingTask={editingTask}
            onCancelEdit={handleCancelEdit}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleComplete={handleToggleComplete}
          />
        </div>
        <div className="page-panel" hidden={activePage !== 'meal-planner'}>
          <MealPlanner
            meals={plannedMeals}
            recipes={recipes}
            storageError={mealStorageError}
            onSaveMeal={handleSavePlannedMeal}
            onRemoveMeal={handleRemovePlannedMeal}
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