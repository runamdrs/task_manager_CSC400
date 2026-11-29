# Final Portfolio — What We Still Need

Audit of the repository against the CSC 400 Final Project rubric, 19 Nov 2026.
Branch `development`, 58 tests passing, production build succeeding.

---

## 1. The framing problem worth deciding first

The assignment calls the deliverable **"TaskFlow Version 2.0"** and says
requirements must *"preserve original core functionality unless intentionally
changed."* We built a meal-planning application on top of a generic task
manager. That is fine — but it has to be stated as a deliberate decision in
Section 2, not left for the grader to notice.

**Consequence: keep the task manager on the Dashboard.** `DashboardPage.jsx`
still imports `TaskForm` and `TaskList` and renders the original TaskFlow
add-a-task form. Earlier planning treated that as leftover clutter to delete.
Against this rubric it is the opposite — it is the preserved original core
functionality, and removing it would mean TaskFlow 2.0 can no longer do what
TaskFlow did. Keep it, give it a heading that explains what it is (for example
"Kitchen Tasks"), and document it in the Final Requirements Checklist as
*preserved*.

---

## 2. Section-by-section gaps

Legend: ✅ have it · ⚠️ partly · ❌ missing

### Section 1 — Project Overview (5 pts)

| Needed | Status | Action | Owner |
|---|---|---|---|
| Title, members, semester, GitHub link | ❌ | Write cover section | Runa |
| Problem & intended users | ❌ | One paragraph — who cooks from a weekly plan and why the original task manager did not serve them | Runa |
| Major enhancements + screenshot of final app | ⚠️ | List the five features; take the screenshot once the merge is committed | Runa |
| User walkthrough | ⚠️ | Reuse the demo sequence from `SPRINT_2_PLAN.md` §2.x | Runa |

### Section 2 — Requirements Engineering & Implementation (25 pts, the largest)

| Needed | Status | Action | Owner |
|---|---|---|---|
| **Milestone 2 document** (existing system analysis, stakeholders, functional/non-functional requirements, product backlog, user stories, acceptance criteria) | ❌ **not in the repo** | Find the submitted Milestone 2 and paste it in. If it does not exist in a reusable form it has to be rewritten — this is 8 of the 25 points | Whoever submitted M2 |
| Requirements fulfilment — working features, not cosmetic | ✅ mostly | Grocery list, recipe-linked meals, settings, dashboard are real working code | — |
| Original functionality preserved or intentionally changed | ⚠️ | See §1 above — keep the task manager and justify the pivot | Runa |
| **Final Requirements Checklist table** | ❌ | Build the table: requirement / status / evidence figure / explanation. Include honest "Not Implemented" rows | All |
| Non-functional requirements addressed | ⚠️ | We can claim: data persistence via `localStorage`, accessibility, modular architecture, unit-tested shared logic | Runa |

### Section 3 — Architecture & Code Quality (15 pts)

| Needed | Status | Action | Owner |
|---|---|---|---|
| **Milestone 4 architecture diagrams** | ❌ not in repo | Retrieve the original diagram | Whoever submitted M4 |
| Final architecture + folder-structure screenshot + what changed | ⚠️ | Screenshot `src/`; explain the selector/service/util split and the i18n addition | Runa |
| 2 code examples showing modularity, reuse or refactoring | ✅ **easy points** | (a) `src/selectors/grocery.js` + `src/utils/ingredientQuantities.js` — pure shared logic used by Dashboard and Grocery List alike. (b) The refactor that collapsed three duplicate quantity parsers into one tested utility | Runa |
| 2 design decisions with rationale and impact | ✅ **easy points** | (a) Grocery items are *derived* from planned meals, never stored — so deleting a meal can never orphan an item. (b) Purchase status is stored separately from derived data. Both are already written up in `SMARTPREP_FUTURE_FEATURES.md` | Runa |

### Section 4 — UI Design & Accessibility (15 pts)

| Needed | Status | Action | Owner |
|---|---|---|---|
| **Figma link + original prototype screenshots** | ❌ not in repo | Retrieve from Milestone 4 | Whoever made the prototype |
| Final UI screenshots of major interfaces | ❌ | Capture: Dashboard, Meal Planner, Recipes, Recipe Detail, Grocery List, Settings | Each page owner |
| Prototype vs final comparison | ❌ | Needs the Figma first | Katlyn |
| **2 accessibility considerations with evidence** | ✅ **already done — just screenshot it** | The code already has 23 `aria-label`s, `aria-current="page"` on the active nav item, `aria-pressed` on cooking-step toggles, `aria-valuenow/min/max` on the grocery progress bar, `aria-modal` + `aria-describedby` on the meal form, and `visually-hidden` labels on inputs. Pick two, screenshot the code and the rendered result | Runa |

### Section 5 — Agile Development & Risks (10 pts)

| Needed | Status | Action | Owner |
|---|---|---|---|
| **Milestone 5 (Sprint 1 Planning)** | ❌ not in repo | Retrieve | — |
| **Milestone 6.1 (Sprint Review & Retrospective)** | ❌ not in repo | Retrieve | — |
| Milestone 6.2 (Sprint 2 Planning) | ✅ | `SPRINT_2_PLAN.md` — commit it | Runa |
| Planned vs completed, challenges, adaptations | ⚠️ | **Use the grocery-list revert incident**: PR #8 merged Caleb's page, PR #9 reverted it, then it was reapplied with styling restored. That is a genuine integration challenge with a visible resolution in the history | Runa |
| Risk table with 2 risks, likelihood, impact, outcome | ⚠️ | Candidates with real evidence: (a) *integration conflicts* — likelihood high, impact high, outcome: the revert and reapply above, plus the unfinished merge we hit this week. (b) *uneven workload / late delivery* — the Grocery List arriving in Sprint 2 rather than Sprint 1 | Runa |

### Section 6 — GitHub & Engineering Practices (10 pts) — **highest risk section**

| Needed | Status | Action | Owner |
|---|---|---|---|
| **Milestone 3 (Collaborative Git Workflow)** | ❌ not in repo | Retrieve | — |
| Meaningful commits from ≥2 members, identified | ✅ | All four members have commits. Note the imbalance honestly rather than hiding it | Runa |
| Feature branches + ≥1 merged PR | ✅ | Nine PRs, one branch per member | — |
| **≥1 code review with feedback and how it was addressed** | ⚠️ **verify immediately** | Most PRs appear to be self-merged. Check GitHub for any PR with actual review comments. **If there are none, this must happen during the remaining sprint days — it cannot be produced after the fact.** Have one member review another's Sprint 2 PR with substantive comments, and have the author push a commit responding to them | All — this week |
| **1 AI interaction, evaluated/modified, with a benefit or limitation** | ⚠️ | Use the Sprint 2 planning sessions. Good *limitation* example: the assistant reported Cooking Tasks as "not started" when Katlyn had already built the step UI — the team corrected it from the code, and the estimate dropped from 5 points to 3. Good *benefit* example: it measured that the stylesheet had 249 hardcoded colours and no CSS variables, which changed how dark mode and the font setting were sequenced | Runa |

### Section 7 — Ethics (5 pts)

| Needed | Status | Action | Owner |
|---|---|---|---|
| 2 ACM principles with numbers, applied to specific choices | ❌ | Suggested: **1.6 Respect privacy** — all data stays in the browser's `localStorage`, nothing is transmitted, no accounts, no tracking. **1.4 Be fair and take action not to discriminate** — the accessibility work plus the Spanish translation widen who can use the app. Half a page to one page | Any member |

### Section 8 — Final Reflection (5 pts)

| Needed | Status | Action | Owner |
|---|---|---|---|
| Technical challenge | ❌ | Candidate: five features built in isolation with incompatible assumptions — different ingredient field names, three duplicate quantity parsers, meal data trapped in one component — and how the shared selector/utility layer resolved it | Runa |
| Teamwork challenge | ❌ | Candidate: uneven contribution and work landing in bursts, and what we changed in Sprint 2 | All |
| Lessons learned | ❌ | Candidate: agree on shared data structures before building, not after | — |
| Future improvements | ❌ | Candidates: a backend for multi-device sync, finishing the Spanish translation, recipe scaling that flows into grocery quantities | — |

### Section 9 — Technical Documentation (10 pts)

| Needed | Status | Action | Owner |
|---|---|---|---|
| README overview & prerequisites **with versions** | ⚠️ | README is already rewritten for SmartPrep — good. Add required Node version (CI uses 22) and npm version | Runa |
| Installation & configuration | ✅ | `npm ci` documented | — |
| Execution instructions + **screenshot running locally** | ⚠️ | Commands are there; the screenshot is missing | Runa |
| Installs and runs from the documented instructions | ✅ verified today | Build succeeds, 58 tests pass. Re-verify from a clean clone before submitting | Runa |
| **Limitations section** | ❌ | Must list known gaps honestly: recipe serving scaling does not change grocery quantities; cooking progress persistence; any unfinished Spanish screens; no backend | Runa |

---

## 3. Things the rubric does *not* require — stop spending time on them

> *"Testing, automated tests, CI/CD, and deployment are not required."*

So the CI re-enablement task earns no rubric points directly. The existing 58
tests are still worth keeping and are useful evidence under Code Quality, but no
further testing or deployment work is needed for the grade.

---

## 4. Do these first

2. **Find out whether any pull request has real review comments.** If not,
   arrange one this week — it is 3 points that cannot be reconstructed later.
3. **Collect the milestone documents** (M2, M3, M4, M5, M6.1). They carry roughly
   30 of the 100 points and none of them are in the repository.
4. **Decide the TaskFlow framing** and keep the task manager on the Dashboard.
5. **Take the screenshots** — final app, each major page, the folder structure,
   two accessibility examples, the app running locally. Nearly every section
   needs one.
6. **Write the Final Requirements Checklist table**, including honest
   "Not Implemented" rows.
