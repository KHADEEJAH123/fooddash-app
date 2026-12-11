# Test Execution Report

**Project:** FoodDash Food Delivery Application  
**Execution Date:** 2026-12-06  
**Executed By:** Automated QA Pipeline  
**Environment:** Local — Windows 10/11, Node.js v20 LTS, PostgreSQL 15

---

## Executive Summary

| Metric | Value |
|--------|-------|
| Total Tests | 72 |
| Passed | **72** |
| Failed | **0** |
| Pass Rate | **100%** |
| Backend | ✅ http://localhost:5000 |
| Frontend | ✅ http://localhost:5173 |
| Database | ✅ PostgreSQL connected |

---

## Suite 1: API Tests — 40 Tests

**Files:** e2e/api.spec.cjs + e2e/smoke.spec.cjs  
**Config:** playwright.api.config.cjs  
**Duration:** 4.2 seconds | **Mode:** No browser (HTTP requests)

| Group | Passed | Failed |
|-------|--------|--------|
| Health & Public Endpoints | 6 | 0 |
| Authentication | 7 | 0 |
| Customer Flows | 7 | 0 |
| Cart Operations | 4 | 0 |
| Admin Endpoints | 8 | 0 |
| Restaurant Admin | 2 | 0 |
| Rider Flows | 4 | 0 |
| Smoke Tests | 2 | 0 |
| **Total** | **40** | **0** |

```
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
```

---

## Suite 2: UI POM Tests Batch 1 — 29 Tests

**Files:** pom-auth.spec.cjs, pom-browse.spec.cjs, pom-admin.spec.cjs, pom-restaurant.spec.cjs  
**Config:** playwright.config.cjs  
**Mode:** Headed (browser visible), slowMo: 600ms, screenshot: on, video: on  
**Duration:** 1.4 minutes

| Group | Passed | Failed |
|-------|--------|--------|
| Auth (login, logout, redirects) | 9 | 0 |
| Browse (search, filter, detail) | 9 | 0 |
| Admin (dashboard, users, reports) | 6 | 0 |
| Restaurant (dashboard, orders, menu) | 5 | 0 |
| **Total** | **29** | **0** |

```
Running 29 tests using 1 worker

  POM Auth — Login and Session
  ok  1 customer login redirects to restaurants (3.1s)
  ok  2 admin login redirects to admin dashboard (2.8s)
  ok  3 restaurant admin login redirects to restaurant dashboard (2.6s)
  ok  4 rider login redirects to rider dashboard (2.4s)
  ok  5 invalid credentials shows error toast (3.2s)
  ok  6 protected route /orders redirects to login when unauthenticated (1.1s)
  ok  7 protected route /admin redirects to login when unauthenticated (1.0s)
  ok  8 logout clears session and shows login link (4.2s)
  ok  9 login page shows demo credentials box (1.4s)

  POM Browse — Restaurant List and Filters
  ok 10 home page shows all 5 seeded restaurants (2.3s)
  ok 11 search "burger" narrows list to 1 result (2.8s)
  ok 12 cuisine filter Japanese shows 1 restaurant (Sushi Garden) (2.6s)
  ok 13 cuisine filter Italian shows 1 restaurant (Bella Italia) (2.9s)
  ok 14 cuisine filter Indian shows Spice Route (2.5s)
  ok 15 cuisine filter Chinese shows Dragon Palace (2.4s)
  ok 16 clicking All filter resets to 5 restaurants (3.1s)
  ok 17 clicking a restaurant card opens the restaurant detail page (2.2s)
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
```

---

## Suite 3: UI POM Tests Batch 2 — 3 Tests

**File:** pom-rider.spec.cjs  
**Config:** playwright.config.cjs  
**Duration:** 9 seconds

| Group | Passed | Failed |
|-------|--------|--------|
| Rider (dashboard, availability) | 3 | 0 |

```
Running 3 tests using 1 worker

  POM Rider — Dashboard and Availability
  ok  1 rider dashboard loads with correct heading (2.8s)
  ok  2 rider can toggle availability and status changes (3.4s)
  ok  3 rider sees empty state or assignment cards on dashboard (2.1s)

  3 passed (9.1s)
```

---

## Grand Total

| Suite | Tests | Passed | Failed | Pass Rate |
|-------|-------|--------|--------|-----------|
| API Tests | 40 | 40 | 0 | 100% |
| UI Batch 1 | 29 | 29 | 0 | 100% |
| UI Batch 2 | 3 | 3 | 0 | 100% |
| **TOTAL** | **72** | **72** | **0** | **100%** |

---

## Defects Found During Execution

Two defects were discovered during test development (not during the final run). Both were fixed before the final 72-test suite was executed.

| ID | Description | Detected By | Status |
|----|-------------|-------------|--------|
| DEF-001 | Zod v4 `.issues` vs `.errors` API mismatch caused HTTP 500 on validation failure | TC-AUTH-003 | ✅ Fixed |
| DEF-002 | `orderBy: { createdAt: 'desc' }` on Coupon model (no such field) caused HTTP 500 | TC-ADMIN-008 | ✅ Fixed |

Full details in `qa/08-defect-report.md`.

---

## Environment Details

| Component | Version / Value |
|-----------|----------------|
| Node.js | v20.19.0 LTS |
| PostgreSQL | 15.x |
| Playwright | 1.x |
| OS | Windows 10/11 |
| Backend URL | http://localhost:5000 |
| Frontend URL | http://localhost:5173 |
| Workers | 1 (sequential — prevents rate-limit 429 errors) |
| Retries | 0 (failures visible immediately) |
| Screenshots | On failure |
| Video | On failure |

---

## Reproduce

```powershell
# Terminal 1 — start backend
cd D:\kiro\backend
npm start

# Terminal 2 — start frontend
cd D:\kiro\frontend
npm run dev

# Terminal 3 — run all test suites
cd D:\kiro

# Suite 1: 40 API tests
npx playwright test e2e/api.spec.cjs e2e/smoke.spec.cjs --config=playwright.api.config.cjs

# Suite 2: 29 UI tests (auth, browse, admin, restaurant)
npx playwright test e2e/pom-auth.spec.cjs e2e/pom-browse.spec.cjs e2e/pom-admin.spec.cjs e2e/pom-restaurant.spec.cjs --config=playwright.config.cjs

# Suite 3: 3 UI tests (rider)
npx playwright test e2e/pom-rider.spec.cjs --config=playwright.config.cjs

# View HTML report
npx playwright show-report
```
