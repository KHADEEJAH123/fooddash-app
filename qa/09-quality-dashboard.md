# Quality Dashboard

**Project:** FoodDash Food Delivery Application  
**Version:** 1.0  
**Last Updated:** 2026-12-06  
**Status: ✅ ALL GREEN**

---

## Scorecard

| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| Test Pass Rate | **100%** | ≥ 95% | ✅ |
| Total Tests | **72** | ≥ 40 | ✅ |
| Open Defects | **0** | 0 | ✅ |
| Resolved Defects | **2** | — | ✅ |
| Requirement Coverage | **~98%** | ≥ 95% | ✅ |
| Deliverables Done | **10 / 10** | 10 / 10 | ✅ |

---

## Test Results

| Suite | Tests | Passed | Failed | Pass Rate |
|-------|-------|--------|--------|-----------|
| API Tests (40) | 40 | 40 | 0 | 100% |
| UI POM Batch 1 (29) | 29 | 29 | 0 | 100% |
| UI POM Batch 2 (3) | 3 | 3 | 0 | 100% |
| **TOTAL** | **72** | **72** | **0** | **100%** |

---

## Requirements Coverage

| Domain | Stories | Req IDs | Test Cases | Automated | Coverage |
|--------|---------|---------|------------|-----------|----------|
| Authentication | 5 | 7 | 17 | 15 | 100% |
| Browse & Discovery | 5 | 5 | 10 | 10 | 100% |
| Cart | 4 | 5 | 10 | 10 | 100% |
| Coupons | 1 | 2 | 6 | 6 | 100% |
| Orders | 5 | 7 | 12 | 8 | 95% |
| Restaurant Admin | 5 | 5 | 10 | 7 | 90% |
| Rider | 3 | 3 | 7 | 7 | 100% |
| Admin | 2 | 6 | 10 | 10 | 100% |
| Security | — | 3 | 3 | 3 | 100% |
| **TOTAL** | **30** | **43** | **75** | **76** | **~98%** |

---

## Defects

| ID | Description | Severity | Status | Fix File |
|----|-------------|----------|--------|----------|
| DEF-001 | Zod v4 `.issues` vs `.errors` mismatch caused HTTP 500 on validation | High | ✅ Resolved | middleware/validate.js |
| DEF-002 | `orderBy: { createdAt }` on Coupon model (field absent in schema) | High | ✅ Resolved | services/adminService.js |

---

## Deliverables

| # | Deliverable | File | Status |
|---|-------------|------|--------|
| 1 | User Stories | qa/01-user-stories.md | ✅ 30 stories |
| 2 | Test Cases | qa/02-test-cases.md | ✅ 75 cases |
| 3 | RTM | qa/03-rtm.md | ✅ ~98% coverage |
| 4 | POM Scripts | e2e/pages/ + e2e/pom-*.spec.cjs | ✅ 32 UI tests |
| 5 | AI Agents | qa/05-ai-agents.md | ✅ 5 agents |
| 6 | Orchestration | qa/06-orchestration.md | ✅ 6 stages |
| 7 | Execution Report | qa/07-execution-report.md | ✅ 72/72 |
| 8 | Defect Report | qa/08-defect-report.md | ✅ 2 resolved |
| 9 | Quality Dashboard | qa/09-quality-dashboard.md | ✅ This file |
| 10 | Demo Guide | qa/10-final-demo.md | ✅ Viva ready |

---

## API Test Breakdown (40 Tests)

| Test ID | Description | Endpoint | Expected | Result |
|---------|-------------|----------|----------|--------|
| T01 | Health check returns ok | GET /api/health | 200 | ✅ |
| T02 | Restaurants list returns approved | GET /api/restaurants | 200, ≥5 | ✅ |
| T03 | Search by name | GET /api/restaurants?search=burger | 200, 1 result | ✅ |
| T04 | Cuisine type filter | GET /api/restaurants?cuisineType=Japanese | 200 | ✅ |
| T05 | Menu is public | GET /api/restaurants/:id/menu | 200 | ✅ |
| T06 | Unknown restaurant | GET /api/restaurants/999999 | 404 | ✅ |
| T07 | Customer registration | POST /api/auth/register | 201 + token | ✅ |
| T08 | Duplicate email | POST /api/auth/register | 409 EMAIL_EXISTS | ✅ |
| T09 | Short password | POST /api/auth/register | 400 VALIDATION_ERROR | ✅ |
| T10 | Admin login | POST /api/auth/login | 200 + tokens | ✅ |
| T11 | Wrong password | POST /api/auth/login | 401 INVALID_CREDENTIALS | ✅ |
| T12 | No token on protected route | GET /api/customers/profile | 401 | ✅ |
| T13 | Refresh token | POST /api/auth/refresh | 200 + new token | ✅ |
| T14 | Customer profile | GET /api/customers/profile | 200, no passwordHash | ✅ |
| T15 | List addresses | GET /api/customers/addresses | 200, array | ✅ |
| T16 | Add address | POST /api/customers/addresses | 201 | ✅ |
| T17 | Validate coupon SAVE10 | POST /api/coupons/validate | 200, discount=2 | ✅ |
| T18 | Invalid coupon | POST /api/coupons/validate | 422 COUPON_INVALID | ✅ |
| T19 | Coupon below minimum | POST /api/coupons/validate | 422 COUPON_MIN_NOT_MET | ✅ |
| T20 | Order history | GET /api/orders | 200, array | ✅ |
| T21 | Get cart | GET /api/cart | 200 | ✅ |
| T22 | Add item to cart | POST /api/cart | 200, itemCount=2 | ✅ |
| T23 | Add same item again | POST /api/cart | 200, itemCount=3 | ✅ |
| T24 | Clear cart | DELETE /api/cart | 200 | ✅ |
| T25 | List all users (admin) | GET /api/admin/users | 200, ≥10 users | ✅ |
| T26 | Filter users by role | GET /api/admin/users?role=CUSTOMER | 200, CUSTOMER only | ✅ |
| T27 | List restaurants (admin) | GET /api/admin/restaurants | 200, ≥5 | ✅ |
| T28 | Platform settings | GET /api/admin/settings | 200, delivery_fee=2.99 | ✅ |
| T29 | Sales report | GET /api/admin/reports/sales | 200, totalOrders | ✅ |
| T30 | Popular items report | GET /api/admin/reports/popular-items | 200, array | ✅ |
| T31 | RBAC — customer → admin | GET /api/admin/users | 403 | ✅ |
| T32 | List coupons (admin) | GET /api/admin/coupons | 200, ≥5 | ✅ |
| T33 | Restaurant categories | GET /api/restaurants/:id/categories | 200, ≥3 | ✅ |
| T34 | Pending orders (restaurant) | GET /api/restaurant/orders?status=PENDING | 200 | ✅ |
| T35 | Rider profile | GET /api/rider/profile | 200, vehicleType | ✅ |
| T36 | Set availability offline | PATCH /api/rider/profile/availability | 200, false | ✅ |
| T37 | Set availability online | PATCH /api/rider/profile/availability | 200, true | ✅ |
| T38 | List assignments | GET /api/rider/assignments | 200, array | ✅ |
| T39 | Smoke: API health | GET /api/health | 200, status=ok | ✅ |
| T40 | Smoke: restaurants seeded | GET /api/restaurants | 200, ≥5 | ✅ |

---

## UI Test Breakdown (32 Tests)

| Test ID | Description | Page | Result |
|---------|-------------|------|--------|
| U01 | Customer login → /restaurants | Login | ✅ |
| U02 | Admin login → /admin | Login | ✅ |
| U03 | Restaurant login → /restaurant | Login | ✅ |
| U04 | Rider login → /rider | Login | ✅ |
| U05 | Invalid credentials shows toast | Login | ✅ |
| U06 | /orders → /login (unauthenticated) | ProtectedRoute | ✅ |
| U07 | /admin → /login (unauthenticated) | ProtectedRoute | ✅ |
| U08 | Logout clears session | Navbar | ✅ |
| U09 | Demo credentials box visible | Login | ✅ |
| U10 | Home shows 5 seeded restaurants | RestaurantList | ✅ |
| U11 | Search "burger" → 1 result | RestaurantList | ✅ |
| U12 | Filter Japanese → 1 (Sushi Garden) | RestaurantList | ✅ |
| U13 | Filter Italian → Bella Italia | RestaurantList | ✅ |
| U14 | Filter Indian → Spice Route | RestaurantList | ✅ |
| U15 | Filter Chinese → Dragon Palace | RestaurantList | ✅ |
| U16 | All filter resets to 5 | RestaurantList | ✅ |
| U17 | Card click → /restaurants/:id | RestaurantList | ✅ |
| U18 | Detail shows menu categories | RestaurantDetail | ✅ |
| U19 | Admin dashboard stats visible | Admin/Dashboard | ✅ |
| U20 | User management table loads | Admin/Users | ✅ |
| U21 | CUSTOMER filter shows only customers | Admin/Users | ✅ |
| U22 | Restaurant management loads | Admin/Restaurants | ✅ |
| U23 | Reports page shows metrics | Admin/Reports | ✅ |
| U24 | ≥5 restaurants in admin view | Admin/Restaurants | ✅ |
| U25 | Restaurant dashboard heading | Restaurant/Dashboard | ✅ |
| U26 | Orders page PENDING tab visible | Restaurant/Orders | ✅ |
| U27 | Menu manager shows categories | Restaurant/Menu | ✅ |
| U28 | Menu manager shows category input | Restaurant/Menu | ✅ |
| U29 | Category name input works | Restaurant/Menu | ✅ |
| U30 | Rider dashboard heading | Rider/Dashboard | ✅ |
| U31 | Toggle availability changes status | Rider/Dashboard | ✅ |
| U32 | Dashboard shows empty state or cards | Rider/Dashboard | ✅ |

---

## Reproduce

```powershell
# Start services (two separate terminals)
cd D:\kiro\backend && npm start
cd D:\kiro\frontend && npm run dev

# Run all suites
cd D:\kiro
npx playwright test e2e/api.spec.cjs e2e/smoke.spec.cjs --config=playwright.api.config.cjs
npx playwright test e2e/pom-auth.spec.cjs e2e/pom-browse.spec.cjs e2e/pom-admin.spec.cjs e2e/pom-restaurant.spec.cjs --config=playwright.config.cjs
npx playwright test e2e/pom-rider.spec.cjs --config=playwright.config.cjs
npx playwright show-report
```
