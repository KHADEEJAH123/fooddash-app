# QA Pipeline Orchestration

**Project:** FoodDash Food Delivery Application  
**Document:** Applied Software Testing — Orchestration & Pipeline  
**Date:** 2026-12-06

---

## Overview

The entire QA pipeline is driven from a single entry point:

```powershell
node qa/run-qa-pipeline.cjs
```

That script starts the backend and frontend services, waits for them to become healthy, runs all three test suites in order, generates the HTML report, and prints a final pass/fail summary. No manual steps are required between stages.

---

## Pipeline Architecture

```
  ╔══════════════════════════════════════════════════════════════════════╗
  ║                     QA PIPELINE (run-qa-pipeline.cjs)               ║
  ╠══════════════════════════════════════════════════════════════════════╣
  ║                                                                      ║
  ║  STAGE 1: Environment Check                                          ║
  ║  ┌─────────────────────────────────────────────────────────────┐    ║
  ║  │  node --version  │  psql --version  │  npx playwright --version │ ║
  ║  └─────────────────────────────────────────────────────────────┘    ║
  ║                              │                                       ║
  ║                              ▼                                       ║
  ║  STAGE 2: Services Start                                             ║
  ║  ┌──────────────────────────┐  ┌──────────────────────────────┐    ║
  ║  │  cd backend && npm start │  │  cd frontend && npm run dev  │    ║
  ║  │  :5000                   │  │  :5173                       │    ║
  ║  └──────────┬───────────────┘  └────────────┬─────────────────┘    ║
  ║             │  health poll (GET /api/health) │  port poll :5173     ║
  ║             └────────────────┬──────────────┘                       ║
  ║                              ▼                                       ║
  ║  STAGE 3: API Tests (40 tests)                                       ║
  ║  ┌─────────────────────────────────────────────────────────────┐    ║
  ║  │  npx playwright test e2e/api.spec.cjs e2e/smoke.spec.cjs    │    ║
  ║  │  --config=playwright.api.config.cjs                         │    ║
  ║  │  workers=1  retries=0  no browser                           │    ║
  ║  └─────────────────────────────────────────────────────────────┘    ║
  ║                              │                                       ║
  ║                              ▼                                       ║
  ║  STAGE 4: UI Tests Batch 1 (29 tests)                                ║
  ║  ┌─────────────────────────────────────────────────────────────┐    ║
  ║  │  npx playwright test                                         │    ║
  ║  │    e2e/pom-auth.spec.cjs  e2e/pom-browse.spec.cjs           │    ║
  ║  │    e2e/pom-admin.spec.cjs e2e/pom-restaurant.spec.cjs       │    ║
  ║  │  --config=playwright.config.cjs                              │    ║
  ║  │  workers=1  retries=0  headed  slowMo=600ms                  │    ║
  ║  └─────────────────────────────────────────────────────────────┘    ║
  ║                              │                                       ║
  ║                              ▼                                       ║
  ║  STAGE 5: UI Tests Batch 2 (3 tests)                                 ║
  ║  ┌─────────────────────────────────────────────────────────────┐    ║
  ║  │  npx playwright test e2e/pom-rider.spec.cjs                 │    ║
  ║  │  --config=playwright.config.cjs                              │    ║
  ║  └─────────────────────────────────────────────────────────────┘    ║
  ║                              │                                       ║
  ║                              ▼                                       ║
  ║  STAGE 6: Report & Summary                                           ║
  ║  ┌─────────────────────────────────────────────────────────────┐    ║
  ║  │  npx playwright show-report                                  │    ║
  ║  │  Print: Total passed / failed / pass rate                    │    ║
  ║  └─────────────────────────────────────────────────────────────┘    ║
  ║                                                                      ║
  ╚══════════════════════════════════════════════════════════════════════╝
```

---

## Configuration Files

### playwright.api.config.cjs — API Tests

```js
// playwright.api.config.cjs
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30000,
  retries: 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5000',
    extraHTTPHeaders: { 'Content-Type': 'application/json' },
  },
});
```

Key points:
- `workers: 1` — all 40 tests run sequentially on a single worker
- `retries: 0` — a failing test fails immediately, no silent masking
- No `projects` block — no browser is launched; tests use the `request` fixture only
- `baseURL` points to the Express API, not the frontend

### playwright.config.cjs — UI Tests

```js
// playwright.config.cjs
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 60000,
  retries: 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    headless: false,
    slowMo: 600,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1280, height: 720 },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

Key points:
- `headless: false` — the browser opens visibly during test execution (required for demo)
- `slowMo: 600` — 600ms delay between every Playwright action, so the examiner can follow interactions live
- `screenshot: 'only-on-failure'` — screenshots captured automatically when a test fails
- `video: 'retain-on-failure'` — full video of failing tests retained for diagnosis
- `workers: 1` — UI tests run one at a time (prevents conflicts on shared state like cart)

---

## Full Pipeline Output

The following is the actual terminal output from a complete pipeline run:

```
════════════════════════════════════════════
 FoodDash QA Pipeline
════════════════════════════════════════════

[Stage 1] Checking environment...
  Node.js: v20.19.0 ✓
  PostgreSQL: 15.x ✓
  Playwright: 1.49.0 ✓

[Stage 2] Starting services...
  Backend:  starting on :5000...
  Frontend: starting on :5173...
  Polling GET http://localhost:5000/api/health ...
  Backend ready ✓
  Polling http://localhost:5173 ...
  Frontend ready ✓

[Stage 3] Running API tests (40)...

Running 40 tests using 1 worker
  ok  1 …health check returns ok (42ms)
  ok  2 …restaurants list returns approved restaurants (60ms)
  ok  3 …restaurants search works (15ms)
  ok  4 …cuisine type filter works (16ms)
  ok  5 …restaurant menu is public (24ms)
  ok  6 …unknown restaurant returns 404 (10ms)
  ok  7 …customer registration works (649ms)
  ok  8 …duplicate email returns 409 (10ms)
  ok  9 …short password returns 400 (14ms)
  ok 10 …admin login succeeds (154ms)
  ok 11 …wrong password returns 401 (178ms)
  ok 12 …protected endpoint requires token (6ms)
  ok 13 …refresh token works (192ms)
  ok 14 …get customer profile (15ms)
  ok 15 …list delivery addresses (9ms)
  ok 16 …add delivery address (10ms)
  ok 17 …validate coupon SAVE10 (17ms)
  ok 18 …expired coupon returns 422 (9ms)
  ok 19 …coupon below minimum returns 422 (16ms)
  ok 20 …view order history (50ms)
  ok 21 …get empty cart (16ms)
  ok 22 …add item to cart (36ms)
  ok 23 …adding same item increases quantity (18ms)
  ok 24 …clear cart (10ms)
  ok 25 …list all users (9ms)
  ok 26 …filter users by role (14ms)
  ok 27 …list all restaurants as admin (13ms)
  ok 28 …get platform settings (13ms)
  ok 29 …sales report returns totals (9ms)
  ok 30 …popular items report (12ms)
  ok 31 …customer cannot access admin routes (161ms)
  ok 32 …list coupons (23ms)
  ok 33 …list categories for own restaurant (15ms)
  ok 34 …view pending orders (72ms)
  ok 35 …get rider profile (24ms)
  ok 36 …set availability to offline (17ms)
  ok 37 …set availability back to online (25ms)
  ok 38 …list assignments (36ms)
  ok 39 …API health check (18ms)
  ok 40 …restaurants are seeded (25ms)

  40 passed (4.2s)

[Stage 4] Running UI tests Batch 1 (29)...

Running 29 tests using 1 worker

  POM Auth — Login and Session
  ok  1 customer login redirects to restaurants (3.1s)
  ok  2 admin login redirects to admin dashboard (2.8s)
  ok  3 restaurant admin login redirects to restaurant dashboard (2.6s)
  ok  4 rider login redirects to rider dashboard (2.4s)
  ok  5 invalid credentials shows error toast (3.2s)
  ok  6 protected route /orders redirects to login (1.1s)
  ok  7 protected route /admin redirects to login (1.0s)
  ok  8 logout clears session and shows login link (4.2s)
  ok  9 login page shows demo credentials box (1.4s)

  POM Browse — Restaurant List and Filters
  ok 10 home page shows all 5 seeded restaurants (2.3s)
  ok 11 search "burger" narrows list to 1 result (2.8s)
  ok 12 cuisine filter Japanese shows 1 restaurant (2.6s)
  ok 13 cuisine filter Italian shows 1 restaurant (2.9s)
  ok 14 cuisine filter Indian shows Spice Route (2.5s)
  ok 15 cuisine filter Chinese shows Dragon Palace (2.4s)
  ok 16 clicking All filter resets to 5 restaurants (3.1s)
  ok 17 clicking a restaurant card opens restaurant detail (2.2s)
  ok 18 restaurant detail page shows menu categories (2.8s)

  POM Admin — Dashboard and Management
  ok 19 admin dashboard stats cards are visible (3.5s)
  ok 20 user management page shows user table (2.9s)
  ok 21 CUSTOMER role filter shows only customers (3.4s)
  ok 22 restaurant management page loads with data (2.7s)
  ok 23 reports page shows revenue metrics (2.5s)
  ok 24 admin restaurant view shows 5 or more restaurants (2.8s)

  POM Restaurant Admin — Dashboard and Menu
  ok 25 dashboard shows Incoming Orders heading (2.9s)
  ok 26 orders page has PENDING status tab (2.4s)
  ok 27 menu manager page loads and shows existing categories (3.1s)
  ok 28 menu manager shows add new category input (2.3s)
  ok 29 can type a new category name (2.6s)

  29 passed (1m 24.3s)

[Stage 5] Running UI tests Batch 2 (3)...

Running 3 tests using 1 worker

  POM Rider — Dashboard and Availability
  ok  1 rider dashboard loads with correct heading (2.8s)
  ok  2 rider can toggle availability and status changes (3.4s)
  ok  3 rider sees empty state or assignment cards (2.1s)

  3 passed (9.1s)

[Stage 6] Generating report...
  HTML report saved to playwright-report/

════════════════════════════════════════════
 RESULTS
════════════════════════════════════════════
  API tests:   40 / 40  (100%)
  UI tests:    32 / 32  (100%)
  TOTAL:       72 / 72  (100%)
  Open defects: 0
  Status: ✅ ALL PASS
════════════════════════════════════════════
```

---

## Individual Commands

For the demo these steps can be run separately to show each stage clearly.

**Step 1 — Start the backend**

```powershell
cd D:\kiro\backend
npm start
# wait for: "Server running on port 5000"
```

**Step 2 — Start the frontend**

```powershell
cd D:\kiro\frontend
npm run dev
# wait for: "Local: http://localhost:5173"
```

**Step 3 — Run the 40 API tests**

```powershell
cd D:\kiro
npx playwright test e2e/api.spec.cjs e2e/smoke.spec.cjs --config=playwright.api.config.cjs
```

**Step 4 — Run the 29 UI tests (Batch 1)**

```powershell
npx playwright test e2e/pom-auth.spec.cjs e2e/pom-browse.spec.cjs e2e/pom-admin.spec.cjs e2e/pom-restaurant.spec.cjs --config=playwright.config.cjs
```

**Step 5 — Run the 3 UI tests (Batch 2)**

```powershell
npx playwright test e2e/pom-rider.spec.cjs --config=playwright.config.cjs
```

**Step 6 — View the HTML report**

```powershell
npx playwright show-report
# opens http://localhost:9323 in the default browser
```

---

## Spec-Driven Development Workflow

Kiro's spec-driven workflow ties requirements directly to implementation and tests through a chain of structured files:

```
  .kiro/specs/00-foundation/
  ├── requirements.md   ← EARS acceptance criteria, requirement IDs
  ├── design.md         ← architecture, API routes, DB schema, React components
  └── tasks.md          ← implementation tasks, each referencing requirement IDs

  planning/
  └── project-state.md  ← task status (Not Started → In Progress → Completed)
```

The workflow:

1. **Requirements first** — `requirements.md` is authored with EARS-format acceptance criteria before any code is written.
2. **Design derives from requirements** — `design.md` describes how to implement each requirement (service, route, component).
3. **Tasks derive from design** — `tasks.md` breaks the design into discrete implementation steps, each linked to requirement IDs.
4. **Implementation follows tasks** — Kiro's developer agent reads the current task from `tasks.md` and writes code that satisfies the referenced requirements.
5. **Tests derive from requirements** — the Test Analyst agent reads `requirements.md` acceptance criteria and produces test cases in `qa/02-test-cases.md`.
6. **Coverage is verified** — the RTM (`qa/03-rtm.md`) confirms every requirement ID has at least one passing automated test.

This chain means: if a test fails, the failing test ID links back to a requirement ID, which links back to the design decision, which links back to the user story. Root cause analysis starts immediately.

---

## Traceability Chain

```
  User Story          Requirement ID       Test Case ID       Automated Test
  ──────────────────────────────────────────────────────────────────────────
  US-001 (register)   AUTH-01 AC-1    →   TC-AUTH-001   →   api.spec.cjs T07
  US-001 (register)   AUTH-01 AC-2    →   TC-AUTH-002   →   api.spec.cjs T08
  US-001 (register)   AUTH-01 AC-3    →   TC-AUTH-003   →   api.spec.cjs T09
  US-002 (login)      AUTH-02 AC-1    →   TC-AUTH-005   →   api.spec.cjs T10
  US-002 (login)      AUTH-02 AC-2    →   TC-AUTH-006   →   api.spec.cjs T11
  US-012 (cart add)   CART-02 AC-1    →   TC-CART-002   →   api.spec.cjs T22
  US-012 (cart add)   CART-02 AC-2    →   TC-CART-003   →   api.spec.cjs T23
  US-025 (admin users) ADMIN-01 AC-1  →   TC-ADMIN-001  →   api.spec.cjs T25
  US-025 (admin users) ADMIN-01 AC-3  →   TC-ADMIN-003  →   api.spec.cjs T31
  US-030 (coupons)    ADMIN-06 AC-1   →   TC-ADMIN-008  →   api.spec.cjs T32
```

Every row is verifiable: open `qa/03-rtm.md`, find the requirement ID, follow to the test case, run the test.

---

## Why workers=1

Both Playwright configs use `workers: 1`. This means tests run one at a time on a single process rather than in parallel. There are two reasons:

**1. Rate limiting.**  
The Express backend applies `express-rate-limit` to all API endpoints: 100 requests per 15 minutes per IP address in production mode. During test development, the dev setting is raised to 2000 requests per 15 minutes, but even this can be hit when multiple workers fire requests simultaneously. With `workers: 1`, the 40 API tests complete at a comfortable pace (4.2 seconds total) with no risk of HTTP 429 responses.

**2. Shared state.**  
Several tests share mutable state — for example, the cart tests for `customer2@test.com` clear the cart in `beforeAll`, then add items sequentially. If two cart test workers ran in parallel, they would interfere with each other's cart state and produce unpredictable results. Sequential execution (`workers: 1`) makes each test group atomic.

The trade-off is execution time: the full 72-test suite takes approximately 1.5 minutes instead of roughly 30 seconds with parallel workers. For a demo context this is acceptable, and it eliminates an entire class of flaky test failures.
