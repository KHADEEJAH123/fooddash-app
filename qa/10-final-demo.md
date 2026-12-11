# Final Demo Guide — FoodDash QA

**Project:** FoodDash Food Delivery Application  
**Module:** Applied Software Testing  
**Date:** 2026-12-06

---

## Project Summary

| # | Deliverable | File / Location | Status |
|---|-------------|----------------|--------|
| 1 | User Stories (30) | `qa/01-user-stories.md` | ✅ 30 stories across 8 domains |
| 2 | Test Cases (75) | `qa/02-test-cases.md` | ✅ 75 test cases with IDs, steps, expected results |
| 3 | Requirements Traceability Matrix | `qa/03-rtm.md` | ✅ ~98% coverage |
| 4 | POM Automation Scripts (32 UI tests) | `e2e/pages/` + `e2e/pom-*.spec.cjs` | ✅ 7 POM classes, 5 spec files |
| 5 | AI Agents Document | `qa/05-ai-agents.md` | ✅ 5 agents, hooks, MCP |
| 6 | Orchestration Document | `qa/06-orchestration.md` | ✅ 6-stage pipeline |
| 7 | Execution Report | `qa/07-execution-report.md` | ✅ 72/72 passed |
| 8 | Defect Report | `qa/08-defect-report.md` | ✅ 2 defects found and fixed |
| 9 | Quality Dashboard | `qa/09-quality-dashboard.md` | ✅ All green |
| 10 | Demo Guide (this file) | `qa/10-final-demo.md` | ✅ Viva ready |

**Total automated tests: 72** (40 API + 32 UI)  
**Pass rate: 100%**  
**Open defects: 0**

---

## Pre-Demo Checklist

- [ ] PostgreSQL 15 is running and the `foodapp` database is seeded (`npm run seed`)
- [ ] Backend starts cleanly: `cd backend && npm start` → "Server running on port 5000"
- [ ] Frontend starts cleanly: `cd frontend && npm run dev` → "Local: http://localhost:5173"
- [ ] `GET http://localhost:5000/api/health` returns `{"data":{"status":"ok","database":"connected"}}`
- [ ] Playwright is installed: `npx playwright --version` returns `Version 1.x`

---

## System Start Commands

Open three PowerShell terminals and run one command in each:

```powershell
# Terminal 1 — Backend
cd D:\kiro\backend
npm start

# Terminal 2 — Frontend
cd D:\kiro\frontend
npm run dev

# Terminal 3 — Tests (run when ready to demo)
cd D:\kiro
npx playwright test e2e/api.spec.cjs e2e/smoke.spec.cjs --config=playwright.api.config.cjs
```

---

## Demo Credentials

| Role | Email | Password | Notes |
|------|-------|----------|-------|
| Super Admin | admin@foodapp.com | Admin@123 | Full platform access |
| Customer 1 | customer1@test.com | Customer@123 | Has order history |
| Customer 2 | customer2@test.com | Customer@123 | Used for cart tests |
| Customer 3 | customer3@test.com | Customer@123 | — |
| Customer 4 | customer4@test.com | Customer@123 | — |
| Restaurant (Burger Palace) | owner@burgerpalace.com | Restaurant@123 | Has categories and menu items |
| Restaurant (Sushi Garden) | owner@sushigarden.com | Restaurant@123 | Japanese cuisine |
| Restaurant (Bella Italia) | owner@bellaitalia.com | Restaurant@123 | Italian cuisine |
| Restaurant (Spice Route) | owner@spiceroute.com | Restaurant@123 | Indian cuisine |
| Restaurant (Dragon Palace) | owner@dragonpalace.com | Restaurant@123 | Chinese cuisine |
| Rider (Carlos) | carlos@rider.com | Rider@123 | vehicleType: Motorcycle |
| Rider (Maria) | maria@rider.com | Rider@123 | vehicleType: Bicycle |
| Rider (James) | james@rider.com | Rider@123 | vehicleType: Car |

---

## 10-Minute Viva Script

### Part 1 — Application Walkthrough (3 minutes)

**[Open browser → http://localhost:5173]**

> "This is FoodDash, a full-stack food delivery platform built with React, Node.js/Express, PostgreSQL, and Prisma ORM. It supports four roles: Customer, Restaurant Admin, Rider, and Super Admin."

1. Navigate to `/login`. Point out the demo credentials box. Log in as `customer1@test.com / Customer@123`.
2. After redirect to `/restaurants`, show all 5 seeded restaurants. Type "burger" in the search box — the list filters to Burger Palace.
3. Click the cuisine filter buttons: Japanese → Sushi Garden; All → resets to 5.
4. Click Burger Palace to open the restaurant detail page. Show menu categories (Signature Burgers, etc.).
5. Log out. Log in as `admin@foodapp.com / Admin@123`. Show the Admin Overview dashboard — stats cards for Users, Restaurants, Orders, Revenue.
6. Navigate to Admin → Users. Show the user table. Select the CUSTOMER role filter — only customers shown.
7. Navigate to Admin → Reports. Show the Revenue and Total Orders metrics.

> "The app is fully functional with authentication, role-based access, cart management, coupon validation, and order status tracking."

---

### Part 2 — Testing Demonstration (5 minutes)

**[Switch to Terminal 3]**

> "I have 72 automated tests split across two Playwright configurations. Let me run the API tests first."

**Run API tests:**

```powershell
npx playwright test e2e/api.spec.cjs e2e/smoke.spec.cjs --config=playwright.api.config.cjs
```

> "These 40 tests run as pure HTTP requests — no browser. They cover health checks, authentication, customer flows, cart operations, admin endpoints, restaurant admin, and rider flows. The test suite completes in about 4 seconds."

Point out as tests scroll:
- Tests 7–9: registration and validation
- Test 11: wrong password → 401
- Test 31: customer trying admin route → 403 (RBAC)
- Test 32: list coupons (this was DEF-002 — the fix is in `adminService.js`)

**Run UI tests:**

```powershell
npx playwright test e2e/pom-auth.spec.cjs e2e/pom-browse.spec.cjs --config=playwright.config.cjs
```

> "These use the Page Object Model pattern. Watch the browser — you can see Playwright driving the UI."

Point out:
- The browser opens headed (visible)
- `slowMo: 600ms` so each action is visible
- Tests use named methods (`loginPage.loginAs('admin')`) not raw selectors

**Show the HTML report:**

```powershell
npx playwright show-report
```

> "Playwright generates this HTML report automatically. All 72 tests are listed with timing. We also have screenshots and videos retained for any failures, though we have none today."

---

### Part 3 — Documentation Walk (2 minutes)

> "Let me show the QA deliverables."

**[Open `qa/08-defect-report.md`]**

> "I found two defects during development. DEF-001 was in `validate.js`: Zod v4 uses `.issues` instead of `.errors`, which caused HTTP 500 on validation failure. DEF-002 was in `adminService.js`: the coupon `findMany` ordered by `createdAt`, but that field doesn't exist in the Prisma Coupon model. Both were fixed and verified."

**[Open `qa/09-quality-dashboard.md`]**

> "The dashboard shows 100% pass rate, 0 open defects, and ~98% requirement coverage. Every metric hits its target."

**[Open `qa/03-rtm.md` briefly]**

> "The Requirements Traceability Matrix links every requirement ID to the test cases that exercise it. For example, requirement AUTH-01 is covered by TC-AUTH-001 through TC-AUTH-004."

---

## Viva Q&A

**Q1: What is spec-driven development and how did you use it?**  
Spec-driven development means writing requirements, design, and implementation tasks as structured documents before any code is written. In this project I used Kiro's spec workflow: `requirements.md` defines acceptance criteria with EARS syntax and unique requirement IDs; `design.md` describes how to implement each requirement (routes, services, Prisma schema, components); `tasks.md` breaks the design into ordered implementation steps, each referencing requirement IDs. The Test Analyst agent then reads `requirements.md` to derive test cases. This means every test case is traceable to a requirement and every requirement is traceable to a test.

---

**Q2: What is the Page Object Model and why did you use it?**  
The Page Object Model is a design pattern that wraps a web page's UI elements and interactions in a class. Each POM class has named locators (e.g., `this.emailInput`) and action methods (e.g., `loginAs(role)`). Tests import the class and call methods — they never contain raw selectors. The benefit is maintainability: if the login form's placeholder text changes, I update `LoginPage.cjs` once and all 9 auth tests still work without modification. I have 7 POM classes: `BasePage`, `LoginPage`, `RestaurantListPage`, `AdminDashboardPage`, `RestaurantDashboardPage`, `RiderDashboardPage`, and `CartPage`.

---

**Q3: Explain the five AI agents in your pipeline.**  
Agent 1 (Test Analyst) reads requirements.md and produces structured test cases. Agent 2 (Automation Engineer) converts test cases into Playwright POM scripts. Agent 3 (Test Executor) runs the Playwright suites and captures results. Agent 4 (Defect Reporter) investigates failures, reads source code for root causes, applies fixes, and writes defect entries. Agent 5 (Quality Dashboard) aggregates test results, defect counts, and requirement coverage into `qa/09-quality-dashboard.md`. Kiro co-ordinates all five agents through its spec task system and hooks.

---

**Q4: What defects did you find and how did you fix them?**  
Two defects. DEF-001: `validate.js` called `result.error.errors.map()` — Zod v3 syntax. After upgrading to Zod v4, the property moved to `result.error.issues`, so `errors` was `undefined` and `.map()` threw, causing HTTP 500. The fix uses nullish coalescing: `result.error.issues ?? result.error.errors ?? []`. DEF-002: `adminService.listCoupons()` passed `orderBy: { createdAt: 'desc' }` to `prisma.coupon.findMany()`. The Coupon model in `schema.prisma` has no `createdAt` field, so Prisma threw a runtime error. The fix changes it to `orderBy: { id: 'desc' }`, which is a valid field on every model.

---

**Q5: How does your Requirements Traceability Matrix work?**  
The RTM is a table with one row per requirement ID. Each row shows the user story, acceptance criteria count, the test case IDs that cover it, and a coverage status (Covered / Partial / Not Covered). I generated the RTM by reading `requirements.md` for all requirement IDs and cross-referencing `qa/02-test-cases.md`. Overall coverage is ~98% — most requirements have full automated coverage. The ~2% gap is in complex multi-step order flows (full checkout end-to-end) that are tested manually.

---

**Q6: What is the difference between your API tests and UI tests?**  
API tests use Playwright's `request` fixture — they send HTTP requests directly to the Express backend (`localhost:5000`) with no browser. They are fast (4.2 seconds for 40 tests) and test the API contract: correct HTTP status codes, response body shape, and business rules. UI tests use Playwright's `page` fixture — they launch a real Chromium browser, navigate to the React frontend (`localhost:5173`), and interact with the DOM (clicking, typing, asserting visibility). They are slower (1.4 minutes for 29 tests at 600ms slow-mo) and test the full stack from the user's perspective. I have 40 API tests and 32 UI tests.

---

**Q7: Why did you use `workers: 1` instead of parallel execution?**  
Two reasons. First, rate limiting: Express applies `express-rate-limit` to all endpoints. With the dev setting of 2000 requests per 15 minutes, parallel workers could hit the limit and get HTTP 429 responses, causing false failures. Second, shared state: the cart tests for `customer2@test.com` clear the cart in `beforeAll` then add items sequentially. Parallel workers would race to modify the same cart, producing non-deterministic results. Sequential execution (`workers: 1`) eliminates both problems. The trade-off is a ~1.5 minute total runtime instead of ~30 seconds, which is acceptable for a demo environment.

---

**Q8: What is Kiro and how did it help?**  
Kiro is an agentic IDE — it has access to workspace tools (read_file, str_replace, execute_pwsh, grep_search) and can carry out multi-step implementation tasks autonomously. I used it in spec-driven mode: I wrote `requirements.md` and `design.md`, then Kiro's agents generated `tasks.md`, implemented the backend services and routes, wrote the React pages, and ran the tests. Kiro maintains `planning/project-state.md` to track task status across sessions, and it fires hooks on file-system events (lint on save, test on save, schema sync reminder) to enforce quality gates continuously.

---

**Q9: Explain the Kiro hooks and what each one does.**  
There are seven hooks. `session-recovery.json` fires on `SessionStart` and reads `project-state.md` to tell the new session what tasks were in progress. `test-on-save.json` fires when any backend `.js` file is saved and runs Jest on that file. `lint-on-save.json` fires on save of backend or frontend source files and runs ESLint with `--max-warnings=0`. `schema-sync.json` fires when `schema.prisma` is saved and reminds the agent to run `prisma migrate dev` and `prisma generate`. `secret-guard.json` fires on save of any source file and scans for hardcoded passwords, JWT secrets, and DB connection strings — it exits with code 2 to block the save if a secret is found. `task-complete.json` fires when `project-state.md` is saved and verifies the Definition of Done checklist when a task moves to Completed. `stop-check.json` fires on session end and writes a summary of incomplete tasks and modified files for the next session.

---

**Q10: Describe the full orchestration pipeline.**  
The pipeline has six stages, all triggered by `node qa/run-qa-pipeline.cjs`. Stage 1 checks the environment (Node.js, PostgreSQL, Playwright versions). Stage 2 starts the backend (`npm start`) and frontend (`npm run dev`) as background processes and polls until both are healthy. Stage 3 runs the 40 API tests using `playwright.api.config.cjs` (no browser). Stage 4 runs 29 UI tests (auth, browse, admin, restaurant) using `playwright.config.cjs` (Chromium, headed, slowMo 600ms). Stage 5 runs 3 more UI tests (rider). Stage 6 generates the HTML report with `npx playwright show-report` and prints the final pass/fail summary. The whole pipeline takes about 1.5 minutes.

---

**Q11: Walk through the Zod v4 fix (DEF-001) in detail.**  
In `validate.js`, the middleware calls `schema.safeParse(req.body)`. When validation fails, `safeParse` returns `{ success: false, error: ZodError }`. In Zod v3, `ZodError` exposed the array of issues at `error.errors`. Zod v4 renamed this property to `error.issues` for clarity. The old code accessed `result.error.errors`, which is `undefined` in v4. Calling `undefined.map(...)` throws `TypeError: Cannot read properties of undefined`. The global error handler catches that uncaught exception and responds with HTTP 500. The fix is `const rawIssues = result.error.issues ?? result.error.errors ?? []` — it tries the v4 path first, falls back to v3, and defaults to an empty array so the middleware always returns a clean HTTP 400 with field-level error details.

---

**Q12: Walk through the Prisma `orderBy` fix (DEF-002) in detail.**  
In `adminService.js`, the `listCoupons` function called `prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } })`. Prisma's ORM layer validates `orderBy` keys against the model definition at runtime. Looking at `prisma/schema.prisma`, the `Coupon` model has fields `id`, `code`, `type`, `value`, `minOrderAmount`, `maxUses`, `usedCount`, `expiresAt`, and `isActive` — no `createdAt`. Prisma throws `PrismaClientValidationError: Unknown field 'createdAt' for orderBy`. The global error handler catches this and returns HTTP 500. The fix is `orderBy: { id: 'desc' }`, which orders coupons by their auto-increment primary key (insertion order). This is semantically equivalent to creation date for a table that never updates the PK.

---

## Seed Data Summary

| Entity | Count | Details |
|--------|-------|---------|
| Restaurants | 5 | Burger Palace (American), Sushi Garden (Japanese), Bella Italia (Italian), Spice Route (Indian), Dragon Palace (Chinese) |
| Food Categories | ~15 | 3 per restaurant — e.g. Burger Palace: Signature Burgers, Sides, Drinks |
| Food Items | ~45 | 9 per restaurant on average |
| Customers | 4 | customer1–4@test.com, password: Customer@123 |
| Restaurant Admins | 5 | one per restaurant, e.g. owner@burgerpalace.com |
| Riders | 3 | carlos@rider.com (Motorcycle), maria@rider.com (Bicycle), james@rider.com (Car) |
| Super Admin | 1 | admin@foodapp.com |
| Coupons | 5 | SAVE10 (10% off, min $15), FLAT5 ($5 off, min $20), WELCOME20 (20% off, min $10), FREESHIP ($2.99 off, min $0), BIGDEAL ($10 off, min $50) |
| Platform Settings | 2 | `delivery_fee = 2.99`, `tax_rate = 0.10` |

---

## Kiro Spec Files Evidence

The `.kiro/specs/00-foundation/` directory contains the spec artefacts that drove the entire development process:

| File | Purpose | Key Contents |
|------|---------|-------------|
| `requirements.md` | Source of truth for all test cases | 30 requirements, EARS acceptance criteria, requirement IDs (AUTH-01 … ADMIN-06) |
| `design.md` | Architecture decisions | Service layer design, Prisma schema explanation, React component tree, JWT flow |
| `tasks.md` | Implementation backlog | ~50 tasks, each referencing requirement IDs, ordered by dependency |
| `.config.kiro` | Spec metadata | `specId`, `workflowType: requirements-first`, `specType: feature` |
| `tasks.meta.json` | Task execution state | Timestamps and agent IDs for each completed task |

The `workflowType: requirements-first` configuration tells Kiro to use the requirements → design → tasks pipeline, which is why `requirements.md` was written before any code was implemented. This is the foundation of the traceability chain: every test case in `qa/02-test-cases.md` has a `Requirement ID` column that maps back to a row in `requirements.md`.
