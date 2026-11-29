# Milestone 6.2 — Sprint 2 Planning

**Project:** SmartPrep — meal planning and grocery management application
**Team:** Philipp Hottinger, Katlyn Yang, Caleb Haire, Runa Müderrisoğlu
**Sprint 2:** November 16 – November 30, 2026 (two weeks)
**Presentation:** after Sprint 2

Effort is estimated in story points, where **1 point ≈ half a day of work**.

---

## Part 1 — Sprint Goal

**Turn five separately built features into one working application.**

By the end of Sprint 2, a user should be able to create or choose a recipe in the
Recipe Manager, add it directly to the Meal Planner, see a grocery list generated
automatically from that meal's ingredients, mark groceries as purchased, follow
the recipe's cooking steps with their progress saved, and see all of it summarised
on the Dashboard — with every number on screen derived from real data rather than
placeholder content. The team will also add a Settings page where each member
contributes one user preference, and will finish the sprint with a deployed,
demo-ready build.

Sprint 1 produced five features that each work on their own but do not
communicate. Sprint 2 is primarily an **integration sprint**: most of the
remaining work is connecting what already exists, not building new pages. Because
this is the final sprint before the presentation, it also includes the
documentation, clean-up and rehearsal work needed to present the project.

---

## Part 2 — Sprint Backlog

### 2.1 Unfinished Sprint 1 work carried forward

| User Story / Feature | Tasks | Assigned Member(s) | Estimated Effort |
|---|---|---|---|
| **Grocery List page** — *As a user, I want to see everything I need to buy for the week in one place.* | Page is complete locally but not yet in the shared branch. Open the pull request, review, merge to `main`, and verify it against the existing grocery selectors and purchase storage. | Caleb | 1 point |
| **"Add to Plan" button** — *As a user, I want to add a recipe to my meal plan directly from the recipe page.* | The button exists but is disabled with "Coming soon". Enable it, add a date and meal-category picker, and call the shared function that creates a planned meal. | Katlyn | 3 points |
| **"+ Add Recipe" button** — *As a user, I want to create my own recipes instead of only using built-in ones.* | The button exists but is disabled. Build the create-recipe form (title, meal type, servings, ingredients, steps), store user recipes in `localStorage`, and merge them with the six built-in recipes on read. | Katlyn | 5 points |
| **Cooking task progress (SCRUM-18)** — *As a user, I want my cooking progress to be saved so I do not lose it.* | The step checkboxes and progress counter were built in Sprint 1 but the state is never saved. Add a `cookingProgress` storage service keyed by planned meal, recipe and step, and read it in Recipe Details instead of component state. | Runa | 3 points |

### 2.2 Priority 1 — Shared foundations (first two days of the sprint)

These three tasks unblock almost everything else and must be merged before the
work that depends on them begins.

| User Story / Feature | Tasks | Assigned Member(s) | Estimated Effort |
|---|---|---|---|
| **Shared planned-meal data** — *As a developer, I need one source of truth for planned meals so every page can read and update them.* | Move planned-meal state out of `MealPlanner.jsx` into `App`, pass add/update/remove callbacks as props, remove the legacy seven-day grid, and keep meals saved before this sprint working. | Philipp | 3 points |
| **Settings page foundation** — *As a user, I want a Settings page where my preferences are saved.* | Replace the placeholder with a real page: a `localStorage`-backed settings store, a React context so any component can read preferences, and four separate labelled sections so four members can work without editing the same code. | Runa | 2 points |
| **Theme foundation (CSS design tokens)** — *As a developer, I need the stylesheet to be themeable before any appearance setting can exist.* | The stylesheet currently has no CSS variables: 249 hardcoded colour values and 37 hardcoded font declarations. Define `:root` custom properties for colours and fonts and replace the hardcoded values, leaving the appearance unchanged. | Caleb | 5 points |

### 2.3 Priority 2 — Core integration

| User Story / Feature | Tasks | Assigned Member(s) | Estimated Effort |
|---|---|---|---|
| **Plan meals from the recipe library** — *As a user, I want to choose an existing recipe when planning a meal instead of typing it in.* | Add a recipe picker to the meal form that saves the meal with a recipe reference and reads ingredients live from the recipe. Remove the hand-typed recipe entry path from the Meal Planner, while keeping previously saved meals working. | Philipp | 4 points |
| **Grocery list connected to the rest of the app** — *As a user, I want my grocery list to reflect my meal plan automatically.* | Point the planner's "Generate Grocery List" button at the Grocery List page instead of generating a separate snapshot; link the Dashboard's Grocery Progress card to the page; read planned meals from the shared state; allow purchased items to be un-ticked. | Caleb | 4 points |
| **Dashboard reflecting every feature** — *As a user, I want the Dashboard to show the real state of my meals, groceries and cooking tasks.* | Connect each member's completed feature: meal names link to their recipes, the Grocery Progress card links to the real page, counts include recipe-linked meals, and the "Prep Tasks" card shows real upcoming cooking tasks instead of "Coming Soon". | Runa | 5 points |
| **Consistent ingredient calculations** — *As a developer, I need one shared quantity parser so ingredient amounts agree across the app.* | Three separate copies of the quantity-parsing logic currently exist (recipe serving scaling, the Meal Planner, and the tested shared utility). Keep the tested one and delete the other two. | Katlyn | 2 points |

### 2.4 Priority 3 — Settings preferences (one per member)

Each of these depends on the Settings foundation; the appearance settings also
depend on the theme foundation.

| User Story / Feature | Tasks | Assigned Member(s) | Estimated Effort |
|---|---|---|---|
| **First day of the week** — *As a user, I want to choose whether my week starts on Monday or Sunday.* | Add the preference and feed it into the shared date utility so the Meal Planner, grocery week and Dashboard week all follow the choice. | Runa | 2 points |
| **Light and dark mode** — *As a user, I want to switch between light and dark appearance.* | Define a dark palette over the design tokens and add the toggle, defaulting to the system setting. | Caleb | 2 points |
| **Font preference** — *As a user, I want to choose the application font.* | Offer two or three font choices that swap the font tokens across the whole app. | Katlyn | 2 points |
| **Spanish language option** — *As a Spanish-speaking user, I want to use the application in my own language.* | Move user-facing text into English and Spanish translation files and read it through a language context. Roughly 120–150 strings across eleven components; the exact screens in scope are agreed before work starts. | Philipp | 5 points |

### 2.5 Priority 4 — Sprint close-out and presentation readiness

Because Sprint 2 is the final sprint, this work cannot be deferred.

| User Story / Feature | Tasks | Assigned Member(s) | Estimated Effort |
|---|---|---|---|
| **Automatic continuous integration** | Automatic CI runs are currently paused and only start by hand. Re-enable lint, test and build on every push and pull request. | Philipp | 1 point |
| **Remove starter-project leftovers** | The Dashboard still renders the generic task form inherited from the original TaskFlow starter project, which is unrelated to meal preparation. Remove it. | Runa | 1 point |
| **Project documentation** | Rewrite the README, which still describes the old starter project, and update the feature integration document as each feature is completed. | Each author | 2 points |
| **End-to-end testing and demo rehearsal** | Walk the complete workflow as a team, fix integration defects, prepare demo data, and rehearse the presentation. | All members | 2 points |

### 2.6 Effort summary

| Member | Carried forward | Foundations | Integration | Settings | Close-out | **Total** |
|---|---:|---:|---:|---:|---:|---:|
| Philipp | — | 3 | 4 | 5 | 1 | **13** |
| Katlyn | 8 | — | 2 | 2 | — | **12** |
| Caleb | 1 | 5 | 4 | 2 | — | **12** |
| Runa | 3 | 2 | 5 | 2 | 1 | **13** |
| Shared | — | — | — | — | 4 | **4** |
| | | | | | | **54 points** |

Fifty-four points across four members over two weeks is approximately thirteen
points each, or about six working days per person. This fits the sprint window,
but only because it is a two-week sprint — the same backlog in one week would not
be achievable.

---

## Part 3 — Team Planning

### Priorities

**Which features are most important to complete?**

1. **The three shared foundations**, because nothing else can be built on top of
   them. Planned-meal data must be shared before the Recipe Manager can add a
   meal or the Grocery List can read one; the Settings page must exist before
   four people can add preferences to it; and the stylesheet must be themeable
   before dark mode or a font setting is possible at all.
2. **The connection between the Recipe Manager and the Meal Planner**, in both
   directions. This is the step the entire application depends on: without a link
   between a planned meal and a recipe, the grocery list has nothing to calculate
   from and the cooking tasks have nothing to schedule.
3. **The Grocery List connections**, which complete the main workflow and make
   the "Generate Grocery List" button meaningful.
4. **The Dashboard integration**, which is how the rest of the work becomes
   visible, and the first screen shown in the presentation.
5. **The Settings preferences**, which demonstrate personalisation but are not
   part of the core workflow.

If the sprint runs short, the team will reduce scope in this order: the Spanish
language option first (the largest single item and the one that touches the most
shared files), then the "+ Add Recipe" feature (the demonstration works with the
six built-in recipes), then the appearance settings. The core workflow and the
Dashboard are not negotiable, because without them there is nothing to present.

### Risks

| Risk | Why it matters | How the team will manage it |
|---|---|---|
| **The Thanksgiving holiday falls inside the sprint.** | November 26 is Thanksgiving, so the final week realistically ends around November 24. The usable sprint is closer to nine working days than fourteen. | Schedule all foundation and integration work in week one (Nov 16–22), leave settings and polish for Nov 23–24, and treat Nov 30 as integration testing and submission only. |
| **Dependent tasks are blocked if the foundations are late.** | Seven tasks depend on the three foundation items. | The foundations are due by Wednesday Nov 18. A mid-sprint checkpoint on Nov 20 confirms they have merged before dependent work continues. |
| **Two members are building the same connection from opposite directions.** | A recipe picker in the Meal Planner and an "Add to Plan" button in the Recipe Manager both create a meal from a recipe, and could be implemented incompatibly. | Agree on one shared function in the first planning meeting. Philipp writes it as part of the shared planned-meal work; Katlyn calls it. |
| **The appearance settings require rewriting the same large stylesheet.** | Dark mode and the font preference both depend on replacing 249 hardcoded colour values and 37 font declarations across 2,268 lines. Two people editing that file in the same week would produce unmergeable conflicts. | One member does the token conversion once, first. No one else makes global stylesheet changes while it is in progress. |
| **The Spanish language option touches every file other members are editing.** | Externalising 120–150 strings means modifying the same eleven components everyone else is changing. | Define the screens in scope before starting, and schedule the work after the integration tasks have merged. |
| **Removing hand-typed meal entry could break existing saved data.** | Meals saved before this sprint have no recipe reference. | Removing the entry path is not the same as removing support: previously saved meals must still display and still contribute their ingredients. This is an explicit acceptance criterion. |
| **This is the final sprint — there is no later sprint to absorb overruns.** | Documentation, clean-up, deployment and rehearsal all have to fit inside it. | Close-out tasks are in the backlog as scheduled work rather than assumed, and the scope-reduction order above is agreed in advance. |

### Improvements

**How the team will apply its Sprint 1 retrospective:**

1. **Integrate continuously instead of at the end.** In Sprint 1, work landed in
   two large bursts and features were merged only once they were finished, which
   is why five completed features still do not communicate. In Sprint 2, each
   member merges to the shared branch as soon as a task passes review, and a
   mid-sprint checkpoint on November 20 confirms that integration is actually
   happening.
2. **Agree on shared data structures before writing code.** Several Sprint 1
   features were built on incompatible assumptions — different field names for
   ingredient quantities, three separate copies of the same parsing logic, and
   meal data locked inside one component. The sprint opens with a short meeting
   that settles the shared interfaces, and the decisions are written into the
   project's integration document the same day.
3. **Distribute work explicitly and visibly.** Sprint 1 contributions were uneven.
   Sprint 2 assigns every task to a named member with an effort estimate, and the
   effort summary in §2.6 makes the balance visible to the whole team.
4. **Stop shipping disabled placeholders.** Sprint 1 delivered buttons labelled
   "Coming soon" that looked complete but did nothing. The Definition of Done for
   Sprint 2 requires that a feature actually works, that data which should
   persist is saved and reloads correctly, that tests and the build pass, and
   that another member has reviewed it.
5. **Let the tools catch problems automatically.** Automatic CI runs were paused
   during Sprint 1, so lint, tests and the build only ran when someone remembered
   to start them. Re-enabling automatic checks is a task in this sprint, so every
   pull request is verified before it merges.

> *Items above are drawn from patterns visible in the Sprint 1 work; adjust the
> wording to match the points the team actually raised in its retrospective.*

### Working agreements for this sprint

- **Nov 16:** planning meeting — settle shared data structures and the scope of
  the Spanish translation.
- **Daily:** short written status in the team chat — done, next, blocked.
- **Nov 18:** the three foundation tasks are merged.
- **Nov 20:** mid-sprint checkpoint — confirm integration and apply the
  scope-reduction order if needed.
- **Nov 24:** feature freeze; remaining time is testing, documentation and
  rehearsal.
- **Nov 30:** final integration test, sprint review and retrospective.
- All work goes through pull requests reviewed by another member; no direct
  pushes to the main branch.

---

## Definition of Done

A backlog item is complete when it works as intended; existing features still
work, including data saved before this sprint; anything that must persist is
stored and reloads correctly; new shared logic has unit tests; lint, tests and
the production build pass; another team member has reviewed and merged the pull
request; no placeholder or fictional content remains in the delivered feature;
and the project documentation is updated.
