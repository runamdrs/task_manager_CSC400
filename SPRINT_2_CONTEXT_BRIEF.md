# SmartPrep — Sprint 2 context brief

A self-contained handoff. Paste this, plus `SPRINT_2_PLAN.md` and the actual
assignment prompt, into whatever assistant is writing the deliverable. It
explains what the project is, what was verified against the codebase, what is an
assumption, and what must not be invented.

---

## 0. What the receiving assistant is being asked to do

`SPRINT_2_PLAN.md` is already written in the format Milestone 6.2 requires:
Part 1 Sprint Goal, Part 2 Sprint Backlog (user story / tasks / assigned member /
estimated effort), Part 3 Team Planning (priorities, risks, improvements). Its
engineering content is verified against the repository. Use this brief to answer
questions about the project, to expand any section, or to adapt the plan to a
different rubric — not to re-derive the facts.

**Timeframe note:** the course sets Sprint 2 as **16–30 November 2026, a two-week
sprint**, and it is the **final** sprint before the presentation. Earlier drafts
of this material assumed a one-week sprint with a Sprint 3 afterwards; anything
deferred "to Sprint 3" in older text is wrong. Thanksgiving falls on 26 November,
so usable capacity is about nine working days, not fourteen.

---

## 1. The project

**SmartPrep** is a meal-planning web app built for CSC400 by a four-person
student team. It began as "TaskFlow", a generic task-manager starter, and was
repurposed; some task-manager code still exists inside the Dashboard, and the
README still describes the old starter.

- **Stack:** React 19, Vite 8, Vitest 5, oxlint. No backend, no database, no
  accounts — all state is in browser `localStorage`.
- **Repository:** `runamdrs/task_manager_CSC400`, trunk is `main`, with a
  `development` branch and one long-lived personal branch per teammate.
- **Issue tracking:** Jira. The only ticket ID that appears in the codebase is
  **SCRUM-18** (Cooking Tasks). Other ticket numbers are unknown — do not invent
  any.
- **Scrum roles:** the team runs weekly sprints. Formal role assignments
  (Scrum Master, Product Owner) are not recorded in the repository. If the rubric
  requires them, ask rather than assume.

### Five features, four owners

| Feature | Owns | Owner |
| --- | --- | --- |
| Meal Planner | Scheduled meals, dates, meal categories | Philipp |
| Recipes | Recipe details, ingredients, cooking steps | Katlyn |
| Grocery List | Consolidated grocery items, purchase status | Caleb |
| Cooking Tasks (SCRUM-18) | Per-step completion for recipe instructions | Runa |
| Dashboard | Read-only summaries of all of the above | Runa |

Architectural rule the team already agreed: the Dashboard keeps **no copy** of
meal, recipe, grocery or cooking data. It reads through shared selectors owned by
each feature. This matters because it is why the plan can add a Grocery List page
without touching the Meal Planner.

---

## 2. Timeline (from commit history — verified)

| Period | What happened |
| --- | --- |
| 1 Sep 2026 | Repository created |
| 17–26 Sep 2026 | First burst of work. Each member set up their branch: meal planner grid, recipe manager, grocery page heading, cooking task category. Four PRs merged. |
| 29 Oct – 5 Nov 2026 | Second, much larger burst. Responsive navigation, SmartPrep branding, polished weekly meal planner, recipe manager components, SmartPrep dashboard, Dashboard connected to real meal and grocery data, Vitest unit tests, GitHub Actions CI. |
| 5 Nov 2026 | Last commit on `main` (`e09fa56`). CI automatic runs paused pending deployment setup. |
| 12 Nov 2026 | Sprint 2 planning — today. |

**Sprint 2 dates are set by the course: 16–30 November 2026**, per the Milestone
6.2 assignment, and it is the final sprint before the presentation. Sprint 1's
boundaries are *not* recorded anywhere — the repository shows two bursts of work
(17–26 Sep and 29 Oct – 5 Nov) that do not map cleanly onto one sprint. If a
deliverable needs Sprint 1's exact dates or its retrospective content, those must
come from the team's Jira board, not from this brief. Note also that 26 November
is Thanksgiving, so the sprint's usable capacity is roughly nine working days.

**Contribution is uneven and the history shows it.** Runa has roughly 70 commits
across two email addresses; Philipp, Katlyn and Caleb have about 3 each.
Caleb's branch `caleb/smart-grocery-list` contains one commit that changes a page
heading and no grocery code. Any write-up that claims balanced contribution will
contradict the repository. Handle this honestly or leave it out — do not assert
the opposite.

---

## 3. Verified state of the code (12 Nov 2026, `main` @ `e09fa56`)

Everything in this section was checked directly in the working tree, not inferred.

| Area | State |
| --- | --- |
| Dashboard | **Working on real data.** Reads planned meals via `loadPlannedMeals()`, derives weekly groceries and today's prep via `src/selectors/grocery.js`. One gap: the "Prep Tasks" summary card still renders the literal text **Coming Soon**. |
| Meal Planner | **Working**, free-form only. The user types meal names and ingredients by hand. Planned meals have **no `recipeId`** — there is no link to the Recipes library. The meal list lives in `MealPlanner.jsx` local state (578 lines) and reaches `App` through an `onPlanChange` callback. |
| Recipes | 6 static recipes in `src/data/recipes.js`. Search, meal-type, prep-time and dietary filters and serving scaling all work. **"+ Add Recipe" (`RecipesPage.jsx:96`) and "Add to Plan" (`RecipeDetail.jsx:173`) are both rendered `disabled` with `title="Coming soon"`** — the buttons exist, the behaviour does not. Ingredient quantity field is **`amount`**, while planned meals use **`quantity`**. Steps are plain strings with **no stable IDs**. The selected recipe is local component state, so no other page can open a specific recipe. |
| Meal categories | Breakfast, Lunch, Dinner — and only those, in four places: the planner's `MEAL_CATEGORIES`, the grocery selector's `MEAL_CATEGORIES`, the Dashboard grouping and the recipe meal-type filter. **No Snack category exists anywhere**, and planned meals have a `date` and a `category` but **no time field**. |
| Grocery List | On `main` the route renders `<PlaceholderPage title="Grocery List" />` and `origin/caleb/smart-grocery-list` holds one commit that changes a page heading. **The team states the page is now finished locally; the Sprint 2 plan assumes that and makes opening the pull request Caleb's first action.** The selectors and purchase store that power it already exist and are unit-tested. |
| Styling | `src/styles.css` is 2,268 lines with **zero CSS custom properties**, **249 hardcoded colour literals** and **37 hardcoded `font-family` declarations** across four stacks (Georgia, Arial, Inter, Arial/Helvetica). Nothing can be re-themed without introducing a token layer first. |
| Internationalisation | **None.** No i18n library, no locale handling, no string catalogue. Roughly 120–150 user-facing strings are inline across the eleven components. |
| Cooking Tasks (SCRUM-18) | **Built by Katlyn inside Recipe Details**, where the integration document requires it: numbered steps with a complete/incomplete toggle, a "3 of 7 complete" counter and completed styling. Only persistence is missing — `completedSteps` is plain `useState` with no storage. Because `App` keeps pages mounted in `hidden` panels, ticks survive sidebar navigation but are lost on **← Back to Recipes** and on refresh. |
| Settings | Placeholder page. |
| Tests | **35 passing in 4 files** via `npm test` (Vitest): grocery selectors, ingredient quantities, date helpers, task storage. No component or integration tests. |
| CI | `.github/workflows/ci.yml` runs lint → test → build on Node 22, but automatic triggers are **paused**: the workflow is `workflow_dispatch` only, so it runs only when started by hand. |
| Deployment | None. The app runs locally via `npm run dev`. |

### Modules that already exist and are reusable

These matter because the Sprint 2 estimates depend on them. The expensive logic
is already written and tested:

- `src/selectors/grocery.js` — `buildGroceryItems()`, `getWeeklyGroceries()`,
  `getTodayPrep()`, `getMealIngredients()`, `indexRecipes()`. Pure functions that
  derive grocery items from planned meals plus recipes. Already supports an
  optional `recipeId` on meals that the Meal Planner does not yet produce.
- `src/utils/ingredientQuantities.js` — `normalizeIngredientName()`,
  `summarizeQuantities()`, `isRequirementCovered()`. Merges "2 cloves" and
  "1 clove" into "3 cloves", converts compatible units, and detects when a
  purchased item no longer covers a grown requirement.
- `src/services/groceryStorage.js` — purchase status store keyed by week start
  plus normalized ingredient name.
- `src/utils/dates.js` — Monday-to-Sunday week math shared with the planner.

**Known duplication:** `MealPlanner.jsx` contains its own private copies of the
quantity-consolidation logic, and Katlyn's recipe-scaling branch adds a third
quantity parser. The plan consolidates all three into the shared utility.

---

## 4. The problem Sprint 2 solves

The five features work in isolation. The product story they are supposed to tell
— plan meals, get a grocery list, cook from it — breaks in exactly three places:

1. **The two pages do not talk to each other, in either direction.** A recipe's
   "Add to Plan" button is disabled, and a planned meal cannot reference a recipe
   at all, so planning "Creamy Tomato Pasta" does not pull in its ingredients —
   the user retypes them.
2. **The Grocery List page is not connected to anything.** It is reported
   finished locally but is not yet on `main`, and the planner's Generate button,
   the Dashboard card and the shared meal data all still need wiring to it. Until
   that happens the Dashboard shows grocery *counts* but hides purchased items,
   so a purchase cannot be undone anywhere in the app.
3. **Cooking progress does not persist.** The step UI is built and working; the
   state is never saved, so pressing Back or refreshing resets it.
4. **Recipes cannot be created.** The library is six hardcoded entries and the
   "+ Add Recipe" button is disabled, so the app has no way to grow.

Sprint 2 closes those gaps and adds a Settings page carrying one user preference
per team member. That is the whole design of the plan.

---

## 5. How the plan is built, and why

### The work split was set by the team, not derived

On 12 Nov the team reassigned Sprint 2 as follows, and the plan follows that
split rather than proposing its own:

- **Philipp** — bring Katlyn's recipes into the Meal Planner, remove hand-typed
  recipe entry from the planner, and add a Spanish language option in Settings.
- **Katlyn** — make the "+ Add Recipe" and "Add to Plan" buttons work on the
  Recipe Manager, and add a font preference in Settings.
- **Runa** — integrate every member's finished feature into the Dashboard, and
  add a first-day-of-week preference in Settings.
- **Caleb** — his Grocery List page is treated as finished; his work is
  connecting it to the other pages, plus light/dark mode in Settings.

Two consequences the team did not state but the plan acts on. Recipe creation
moves wholly to the Recipe Manager, so the Recipe Manager becomes the only place
recipes are created. And Settings turns from one person's page into a four-way
shared feature, which is what drives the sequencing below.

### Sprint goal

> Connect the existing features into one workflow — select a recipe, add it to
> the plan, see the grocery list build itself, track cooking progress, watch the
> Dashboard update — and let the user set how the app looks and behaves.

### The sequencing the codebase forces

Three measurements decide the shape of this sprint:

- **`src/styles.css` has no CSS custom properties at all** — 2,268 lines, **249
  hardcoded colour literals**, **37 hardcoded `font-family` declarations** across
  four different stacks. So dark mode (Caleb) and the font setting (Katlyn) are
  not two small toggles; they are the *same* refactor, and it has to happen once,
  by one person, before either can start.
- **There is no translation infrastructure**, and roughly 120–150 user-facing
  strings are spread across all eleven components — the same components every
  other member is editing this sprint. That makes the Spanish option both the
  largest single item and the one most likely to cause unmergeable conflicts.
- **Planned meals are trapped in `MealPlanner.jsx` local state**, so neither the
  Recipe Manager's "Add to Plan" button nor the Grocery List page can reach them.

The plan therefore opens with three enablers due in the first two days — shared
planned-meal state (Philipp), a Settings skeleton with four separate sections so
four people do not collide in one new file (Runa), and the CSS token layer
(Caleb) — and forbids starting the dependent work until they merge.

### Backlog shape

Priority 0 enablers, Priority 1 integration, Priority 2 the four Settings
preferences, Priority 3 housekeeping. Every task has an owner, a point estimate
and acceptance criteria. 1 point is about half a day of student time.

### The number the plan does not hide

**The split as assigned totals 50 points for a one-week sprint** — Philipp 12,
Katlyn 12, Caleb 11, Runa 13, plus 2 shared. That is roughly 50% more than the
34 points the previous version of this plan carried, and all of the increase is
Settings work rather than the integration that makes the demo exist. The plan
states this plainly in its §5 and gives a ranked cut list: Spanish first (5 pts,
biggest and most conflict-prone), then "+ Add Recipe" (5 pts, since the demo
works fine with six built-in recipes), then dark mode and font if the token layer
has not merged by Saturday. Cutting the first two brings the sprint to 40.

This is presented as information for the team to decide on, not as a refusal to
plan the work they assigned.

### Two risks the plan raises that the team did not

- **Cooking Tasks (SCRUM-18) is mostly built and easy to mis-describe.** Katlyn
  implemented the full step UI inside Recipe Details; only persistence is
  missing. Because `App` keeps pages mounted in `hidden` panels, the progress
  survives sidebar navigation and is lost only on Back or refresh — so a demo
  driven from the sidebar looks like it works. The plan makes persistence a
  3-point task rather than a feature build, and warns against pressing Back on
  stage until it ships.
- **Caleb's page is assumed finished but is not on `main`.** Four other tasks
  connect *to* that page, so the plan makes opening his pull request his first
  action of the sprint, before anything else.

It also flags that removing hand-typed entry from the planner must not remove
*support* for meals already saved without a `recipeId`, and that Philipp and
Katlyn are building the same bridge from opposite ends and need to agree on one
`addMealFromRecipe()` function in `App` on day one.

---

## 6. Mapping the plan onto common Scrum rubric items

| Rubric item | Where it already is | What is missing |
| --- | --- | --- |
| Sprint goal | Plan §1 | — |
| Product backlog | `SMARTPREP_FUTURE_FEATURES.md` | Not formatted as a ranked product backlog |
| Sprint backlog | Plan §4 — enablers, integration, settings and housekeeping, each with owner, points and acceptance criteria | Jira IDs for everything except SCRUM-18 |
| User stories | — | The backlog is written as tasks with acceptance criteria, not "As a… I want…" lines. Converting them is safe formatting work. |
| Story point estimates | Plan §4, totalled in §5 — **50 points as assigned** | No planning-poker record |
| Capacity / overcommitment analysis | Plan §5 — per-member totals and a ranked cut list | — |
| Velocity | — | **Unknown.** No points were assigned in earlier sprints. Do not fabricate a figure. |
| Burndown chart | — | Can be constructed from 50 points over 7 days, but it is a projection, not measured data. Label it as such. |
| Definition of Done | Plan §9 | — |
| Ceremonies | Plan §8 — day-1 decision call, async standup, Saturday check, review, retrospective | No record of past ceremony attendance |
| Risk register | Plan §7 — 8 risks with mitigations | — |
| Dependencies | Plan §3 and §7 — the enabler ordering diagram | — |
| Sprint 1 review/retro | — | Not in the repository. Must come from the team. |
| Team roles | §1 of this brief — feature ownership | Scrum Master / Product Owner not recorded |
| Architecture / design docs | `SMARTPREP_FUTURE_FEATURES.md`, §3 above | No diagrams |
| Testing strategy | 35 unit tests, CI pipeline | No component or integration tests; CI triggers paused |

---

## 7. Guardrails — what must not be invented

The repository is checkable by the instructor. Everything below would be caught.

**Do not invent:**
- Velocity figures, past sprint point totals, or burndown data from earlier sprints
- Jira ticket IDs other than SCRUM-18
- Sprint 1 retrospective outcomes, ceremony dates or attendance
- Test counts other than 35 passing in 4 files
- Any claim that the Grocery List, Cooking Tasks or recipe-linked meals already
  work — they do not
- Any claim that "Add to Plan" or "+ Add Recipe" work, or that snack meals,
  snack recipes or meal times exist — all are absent or disabled
- Any claim that the app has theming, CSS variables, dark mode, a font setting or
  any language other than English — it has none of these
- That Cooking Tasks (SCRUM-18) is unbuilt — the step UI exists and works; only
  persistence is missing
- That the 50-point total is achievable in one week without cuts — the plan says
  the opposite
- Deployment URLs, staging environments or coverage percentages
- Claims of evenly distributed contribution
- Scrum Master or Product Owner assignments

**Safe to generate**, because it is formatting rather than fact:
- Rewriting stories into a strict "As a… I want… so that…" template
- Task breakdowns beneath each story
- A projected burndown, clearly labelled as a projection
- Sprint capacity arithmetic from the 7–8 points per person stated in the plan
- Presentation structure, slide outlines, speaker notes
- Prose expansion of the rationale in §5 above

**Ask the user for:** the assignment prompt and rubric, the real sprint
numbering and dates, Jira ticket IDs, Scrum role assignments, and anything the
rubric wants about Sprint 1.

---

## 8. One-paragraph summary, if only one paragraph fits

SmartPrep is a React meal-planning app built by four CSC400 students, with five
features — Meal Planner, Recipes, Grocery List, Cooking Tasks and Dashboard —
each owned by a different team member and all persisted to browser
`localStorage`. As of 12 Nov 2026 the Meal Planner, Recipes and Dashboard work,
but they do not connect: the "Add to Plan" and "+ Add Recipe" buttons on a recipe
are disabled placeholders, planned meals cannot reference a recipe, and
cooking-step progress is lost on navigation. Sprint 2 (16–30 Nov) closes those
seams and adds a four-way Settings page — language, font, week start day and
light/dark mode, one preference per team member. The plan opens with three
enablers that everything else waits on, because planned meals are trapped in one
component's local state, the Settings page does not exist yet, and the
2,268-line stylesheet has no CSS variables at all, so dark mode and the font
setting are the same refactor and must be done once by one person. As assigned
the sprint totals 47 points in a one-week sprint, about 40% more than the
previous plan carried, so the document ends with per-member loads and a ranked
cut list rather than a promise it will all fit. It is the final sprint, so documentation, clean-up, deployment and
rehearsal are scheduled inside it rather than deferred, and the team presents
afterwards.
