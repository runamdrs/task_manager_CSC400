# SmartPrep

SmartPrep is a React and Vite weekly meal-planning and grocery application
(TaskFlow Version 2.0). Planned meals, user-created recipes, grocery purchase
progress, user-added grocery items, and interface preferences are stored in the
browser's `localStorage`; there is no backend and no external database.

## Prerequisites

| Requirement | Version | Notes |
| --- | --- | --- |
| Node.js | 22.x or newer | CI runs on Node 22; verified locally on 24.11.0. Node 20 or earlier is unsupported — Vite 8 requires Node 20.19+ / 22.12+. |
| npm | 10 or newer | Ships with Node. Verified on 11.6.1. |
| Browser | Any current browser | `localStorage` must be enabled; data is not retained in a private window that blocks it. |
| Internet | Optional | Needed once for `npm ci`, and for the built-in recipe photographs. Everything else works offline. |

No API keys, environment variables, `.env` file, or database configuration is
required. The application runs as cloned.

## Run locally

```bash
git clone https://github.com/runamdrs/task_manager_CSC400.git
cd task_manager_CSC400
npm ci
npm run dev
```

Then open the URL Vite prints (`http://localhost:5173/` unless that port is
taken).

## Project checks

| Command | Description |
| --- | --- |
| `npm run lint` | Lint the project with Oxlint |
| `npm test` | Run the Vitest unit tests (134 tests across 15 files) |
| `npm run build` | Create the production build |
| `npm run preview` | Preview the production build locally |

GitHub Actions runs dependency installation, linting, tests, and the production
build on branch pushes and pull requests. It can also be started manually.

## Current features

### Meal planning

- Plan, edit, and remove dated meals across a seven-day planner with Breakfast,
  Lunch, Dinner, and Snack slots
- Drag a meal to another day or category; dropping it on an occupied slot swaps
  the two meals
- Navigate week by week, or jump to any week with the date picker

### Recipes

- Browse eight built-in recipes, with search across titles, descriptions,
  ingredient names, and dietary tags, plus filters for meal type, prep time, and
  diet, and three sort orders
- Create your own recipes with an uploaded photo; they persist alongside the
  built-in ones
- Open a recipe for its ingredients, ordered cooking steps, times, servings, and
  calories per serving; the servings stepper rescales the ingredient amounts
- Add a recipe to the plan from the recipe page, or pick one from inside the
  meal dialog

### Grocery list

- Derive a combined grocery list from planned meals and their recipes, scaled to
  each meal's servings, with duplicate ingredients consolidated and compatible
  quantities combined
- Items are grouped into collapsible aisle categories (Produce, Meat & Seafood,
  Dairy & Eggs, Bakery, Pantry, Spices & Seasoning, Frozen, Other) with a
  purchased-of-total count on each heading
- Each line shows which planned meals need it; an item whose required amount
  grows after purchase is reported as "Needs more"
- Add your own items for things no meal covers; they are kept separate from
  derived items and retire once purchased and the week ends

### Dashboard and preferences

- See the week summarized from the same shared data every page uses: planned
  meals, grocery progress, today's shopping, and the cooking steps for the next
  meal due
- Switch the interface between English, Spanish, and German; choose one of five
  typefaces; pick a light or dark theme; and set the week's first day.
  Preferences are saved between visits

Recipe names, descriptions, ingredient names, and other user content are kept as
entered and are not translated — only interface strings are.

## Known limitations

- **Cooking step progress is not saved.** Ticking steps works in the recipe view
  and on the dashboard, but the state is lost on navigation or refresh.
- **Derived aisles, icons, and calories can be wrong.** All three are computed
  from the ingredient name; an unrecognized ingredient falls into "Other" with a
  generic icon and contributes nothing to the calorie estimate.
- **Calorie figures are rough estimates**, from an offline table of approximate
  values. They are a starting point to overwrite, not nutrition data, and are not
  suitable for medical or dietary decisions.
- **Data is per-browser.** It does not sync across devices or browsers, there is
  no export, and clearing site data deletes it permanently.
- **User recipe images are stored inline** as data URLs, which keeps them private
  and offline but counts against the browser's storage quota.
- **Built-in recipe photographs load from external URLs**, so they appear blank
  offline. Everything else still works.
- **Favourites, saved dietary preferences, and meal suggestions were not built.**
- Dark mode contrast has not been fully audited, and the accessibility markup has
  not been verified with a screen reader.

## Project history

SmartPrep extends the CSC 400 TaskFlow starter application. The original generic
task manager was removed in the final sprint — deliberately, because its concept
is covered better by two concrete features that connect to the rest of the app:
grocery items to buy and cooking steps to complete. The storage pattern those
original components established is still the one every service module follows.
