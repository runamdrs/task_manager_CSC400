// Pure helper behind drag-and-drop in the Meal Planner (called from App.jsx's
// handleMovePlannedMeal). Never mutates its input, so React sees a new array.

/**
 * Returns `meals` with the meal `mealId` moved to `date`/`category`. If another
 * meal already sits in that slot, the two swap places. Returns null when the
 * meal doesn't exist; returns the same array when nothing changes.
 */
export function moveMeal(meals, mealId, date, category) {
  const movingMeal = meals.find((meal) => meal.id === mealId);
  if (!movingMeal) return null;
  if (movingMeal.date === date && movingMeal.category === category) return meals;

  const occupant = meals.find(
    (meal) => meal.id !== mealId && meal.date === date && meal.category === category
  );
  return meals.map((meal) => {
    if (meal.id === mealId) return { ...meal, date, category };
    // The occupant takes the moving meal's old slot, completing the swap.
    if (occupant && meal.id === occupant.id) {
      return { ...meal, date: movingMeal.date, category: movingMeal.category };
    }
    return meal;
  });
}
