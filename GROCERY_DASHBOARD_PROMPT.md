# Prompt: integrate the Grocery List with the Dashboard

Copy everything below the line into the AI you want to do the work.

---

## Task

Integrate the Smart Grocery List page with the Dashboard in the SmartPrep React
app so the two share one grocery data model and one purchase state. Right now
they use two incompatible models and the Grocery List page is partly broken.

## Project context

- React 19 + Vite 8, plain JavaScript, no TypeScript. State lives in
  `localStorage`; there is no backend.
- Run with `npm run dev`. Check with `npm run lint`, `npm test` (Vitest) and
  `npm run build`.
- Pages are in `src/components/`, derived data in `src/selectors/`, storage
  wrappers in `src/services/`, helpers in `src/utils/`.
- `src/App.jsx` owns the shared state and renders every page inside
  `<div className="page-panel" hidden={activePage !== '...'}>`, so pages stay
  mounted when hidden.
- There is a translation layer: `src/i18n/useTranslation.js` exposes `t()`. Any
  user-facing string you add must go through `t()`.
- `SMARTPREP_FUTURE_FEATURES.md` in the repo root is the team's integration
  spec. Read the sections "Dashboard: Grocery Progress card", "Dashboard:
  Today's Prep Tasks" and "Automatic grocery list generation" before coding.
  Update that file to match whatever you implement.

## The architecture that is already agreed and must not change

Grocery items are **derived, never stored**. They are recomputed from planned
meals plus recipes every render, which is why removing a meal can never leave an
orphaned item and never deletes an ingredient another meal still needs. The only
thing persisted is **purchase status**.

- `src/selectors/grocery.js`
  - `getWeeklyGroceries(meals, recipesById, purchases, dateKey, firstDay)` returns
    `{ weekStart, items, total, purchasedCount, remaining }`.
  - `getTodayPrep(meals, recipesById, weekly, dateKey)` returns today's
    ingredients and meals; each entry carries its `weeklyItem` so it shares the
    same purchase status.
  - `buildGroceryItems(meals, recipesById)` does the consolidation — merging the
    same ingredient across meals and combining compatible units.
- A derived item looks like:
  `{ key, name, quantity, totals, sources: [{ mealId, date, category, recipeId }], status }`
  where `key` is the normalized ingredient name and **`status` is one of
  `'to-buy'`, `'purchased'` or `'needs-more'`** — `'needs-more'` meaning a newly
  planned meal pushed the required quantity above what was bought.
- `src/services/groceryStorage.js` persists purchases under
  `getPurchaseKey(weekStart, itemKey)`. Purchases are keyed to the **Monday** of
  the week so the checkmarks survive a change of the first-day-of-week setting.
- `App.jsx` already computes `weeklyGroceries` and owns
  `handleToggleGroceryPurchased(weekStart, item)`.

## What is currently broken — fix all of it

**1. The Grocery List page renders two different grocery lists stacked on top of
each other.** In `App.jsx` the `grocery-list` panel renders both
`<GroceryList>` and `<PlannedIngredientsPage>`. Both display grocery data and
both show a heading reading "Grocery List". `PlannedIngredientsPage` recomputes
`buildGroceryItems()` independently instead of reading the shared
`weeklyGroceries`. This is a leftover from a merge. Decide on one page and
remove the duplicate, keeping any part of the second one that is genuinely
better.

**2. `GroceryList.jsx` expects a different item shape than the one it receives.**

| `GroceryList.jsx` expects | What `App.jsx` actually passes |
|---|---|
| `item.id` | items have `key`, not `id` |
| `item.purchased` (boolean) | items have `status` (`'to-buy'` / `'purchased'` / `'needs-more'`) |
| `onTogglePurchased(item.id)` | handler signature is `(weekStart, item)` |
| `onAdd({name, quantity})` | **not passed at all** |
| `onDelete(id)` | **not passed at all** |

So today: nothing ever shows as purchased, the counters and progress bar sit at
zero, toggling a checkbox does nothing useful, and clicking "+ Add Item" or the
clear-purchased button calls an undefined prop and throws.

**3. Decide what happens to manual add/delete.** `GroceryList.jsx` has
`window.prompt`-based "add item" and "delete item" features. These cannot work
against a derived list — an item typed by hand has no planned meal behind it and
would vanish on the next render. Pick one and say which you chose:

- **(a) Remove them** — simplest, matches the agreed architecture, and the
  grocery list becomes purely "what your meal plan requires". Replace the
  prompts with a short note telling the user to add meals in the Meal Planner.
- **(b) Keep them** as a genuinely separate "extra items" store in
  `localStorage` (a new service alongside `groceryStorage.js`), rendered in its
  own section below the derived items so the two are never confused.

Prefer (a) unless the spec says otherwise. Whichever you pick, `window.prompt`
and `window.confirm` must go — use a proper form or an existing modal pattern.

## What to build

**Grocery List page**
- Renders the derived `weeklyGroceries.items` using the real `status` field.
- Each row: ingredient name, combined quantity, and a control to mark purchased
  or un-purchase. A `'needs-more'` item must be visibly distinct from both
  `'to-buy'` and `'purchased'` — the user needs to know a new meal raised the
  amount they need.
- Purchased items stay visible, for example struck through or grouped under a
  "Bought" heading, because the Dashboard hides them and this page is the only
  place a purchase can be undone.
- Show which planned meals require each item, using `item.sources`.
- Counts and the progress bar come from `total`, `purchasedCount` and
  `remaining` — do not recount locally.
- Empty state when there are no items.

**Dashboard**
- The Grocery Progress card shows the number of items left to buy, the weekly
  total and a progress bar, all from the same `getWeeklyGroceries()` result.
- Clicking the card navigates to the Grocery List page.
- Empty state: "No groceries needed yet."
- Today's Prep Tasks keeps using `getTodayPrep()`, showing only today's
  unpurchased ingredients.

**Shared state, both directions**
- Ticking an item on the Grocery List page updates the Dashboard immediately,
  and ticking one in Today's Prep updates the Grocery List page. Both go through
  the single `handleToggleGroceryPurchased` in `App.jsx`; neither page keeps its
  own copy of purchase state.

## Rules

- Do not store derived grocery items. Only purchase status is persisted.
- Do not add fake, placeholder or hardcoded grocery items, meals or recipes.
  Every item must come from a real planned meal or recipe ingredient.
- Do not break meals that were saved without a `recipeId` — free-form meals must
  still contribute their own ingredients.
- Do not duplicate the consolidation or quantity-parsing logic. Reuse
  `src/selectors/grocery.js` and `src/utils/ingredientQuantities.js`.
- Keep the existing visual style of the pages; this is an integration task, not
  a redesign.
- All new user-facing text goes through `t()`.
- Preserve the accessibility attributes already present — `role="progressbar"`
  with `aria-valuenow/min/max` on the progress bar, labelled checkboxes, the
  `aria-label`s on buttons. Add equivalents for anything new.

## Acceptance criteria

1. The Grocery List page shows exactly one list, with one heading.
2. Planning a meal from a recipe makes its ingredients appear on the Grocery
   List with no further action.
3. An ingredient needed by two planned meals appears **once**, with its
   quantities combined — not twice.
4. Ticking an item on the Grocery List page moves the Dashboard's Grocery
   Progress numbers and bar, with no page reload.
5. Ticking an item in the Dashboard's Today's Prep marks the same item purchased
   on the Grocery List page.
6. A purchased item can be un-ticked from the Grocery List page.
7. Deleting a planned meal removes only the ingredients that no other planned
   meal still needs.
8. Adding another meal that needs more of an already-purchased ingredient shows
   that item as `'needs-more'` rather than silently staying checked.
9. Purchase state survives a page refresh, and changing the first-day-of-week
   setting does not lose existing checkmarks.
10. No console errors when clicking every control on the page.
11. `npm run lint`, `npm test` and `npm run build` all pass.

## Before you finish

- Add or update unit tests in `src/selectors/grocery.test.js` for any selector
  behaviour you change.
- Update `SMARTPREP_FUTURE_FEATURES.md`: move the Grocery List and Dashboard
  grocery sections from "future work" to "current state", and record which
  option you chose for manual add/delete.
- Summarise what you changed, which files you touched, and anything you decided
  that the team should review.

## One warning about the repository state

There may be an uncommitted merge in the working tree (`git status` showing
unmerged paths in `App.jsx`, `MealPlanner.jsx` and `SettingsPage.jsx`). Check
`git status` first. If the merge is unfinished, stop and say so rather than
building on top of it.
