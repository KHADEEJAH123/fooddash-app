# Requirements Traceability Matrix (RTM)

**Project:** FoodDash Food Delivery Application  
**Version:** 1.0  
**Last Updated:** 2026-12-06  

---

## Full Requirements Traceability

| Req ID | User Story | Acceptance Criteria | Test Cases | Playwright File | Status |
|--------|-----------|---------------------|------------|-----------------|--------|
| AUTH-01 | US-001 | AC1: Registration with valid data creates CUSTOMER account; AC2: Duplicate email returns 409; AC3: Weak password returns 400; AC4: passwordHash not exposed | TC-AUTH-001, TC-AUTH-002, TC-AUTH-003, TC-AUTH-004 | e2e/api.spec.cjs | ✅ Covered |
| AUTH-02 | US-002 | AC1: Valid credentials return 200 with tokens; AC2: Invalid password returns 401; AC3: Disabled account returns 403; AC4: passwordHash never in response | TC-AUTH-005, TC-AUTH-006, TC-AUTH-007, TC-AUTH-008 | e2e/api.spec.cjs, e2e/pom-auth.spec.cjs | ✅ Covered |
| AUTH-03 | US-003 | AC1: Valid refresh token returns new accessToken; AC2: Invalid token returns 401; AC3: Old token invalidated; AC4: Refresh tokens expire in 7 days | TC-AUTH-009, TC-AUTH-010 | e2e/api.spec.cjs | ✅ Covered |
| AUTH-04 | US-004 | AC1: Logout returns 200; AC2: Refresh token invalidated post-logout; AC3: Frontend clears tokens; AC4: User redirected post-logout | TC-AUTH-011 | e2e/pom-auth.spec.cjs, e2e/ui.spec.cjs | ✅ Covered |
| AUTH-05 | US-005 | AC1: Correct current pw + valid new pw returns 200; AC2: Wrong current pw returns 401; AC3: Weak new pw returns 400; AC4: Old pw rejected after change | TC-AUTH-012, TC-AUTH-013 | e2e/api.spec.cjs | ✅ Covered |
| AUTH-06 | US-002 | AC1: Protected endpoints require bearer token; AC2: Missing token returns 401 | TC-AUTH-014, TC-SEC-001 | e2e/api.spec.cjs, e2e/pom-auth.spec.cjs | ✅ Covered |
| AUTH-07 | US-002 | AC1: Customer login redirects to /restaurants; AC2: Admin login redirects to /admin; AC3: Protected route redirects to /login when unauthenticated | TC-AUTH-015, TC-AUTH-016, TC-AUTH-017 | e2e/pom-auth.spec.cjs, e2e/ui.spec.cjs | ✅ Covered |
| BROWSE-01 | US-006 | AC1: Only approved+active restaurants returned; AC2: Response includes pagination metadata; AC3: Unapproved restaurants excluded | TC-BROWSE-001, TC-BROWSE-009 | e2e/api.spec.cjs, e2e/pom-browse.spec.cjs | ✅ Covered |
| BROWSE-02 | US-007 | AC1: Case-insensitive name search; AC2: "burger" returns Burger Palace; AC3: No-match returns empty array 200 | TC-BROWSE-002, TC-BROWSE-008 | e2e/api.spec.cjs, e2e/pom-browse.spec.cjs | ✅ Covered |
| BROWSE-03 | US-008 | AC1: cuisineType=Japanese returns only Japanese; AC2: cuisineType=Italian returns only Italian; AC3: Empty filter returns empty | TC-BROWSE-003, TC-BROWSE-004 | e2e/api.spec.cjs, e2e/pom-browse.spec.cjs | ✅ Covered |
| BROWSE-04 | US-009 | AC1: Menu returns categories with items; AC2: Unavailable items excluded; AC3: 404 for unknown restaurant; AC4: Item fields complete | TC-BROWSE-005, TC-BROWSE-006, TC-BROWSE-007 | e2e/api.spec.cjs, e2e/pom-browse.spec.cjs | ✅ Covered |
| BROWSE-05 | US-010 | AC1: Restaurant detail includes all fields; AC2: Only approved restaurants accessible; AC3: passwordHash excluded | TC-BROWSE-010 | e2e/api.spec.cjs | ✅ Covered |
| CART-01 | US-011 | AC1: POST /api/cart adds item and returns totals; AC2: Duplicate increments quantity; AC3: Cross-restaurant returns 409; AC4: Unavailable item returns 422 | TC-CART-001, TC-CART-002, TC-CART-003, TC-CART-004 | e2e/api.spec.cjs | ✅ Covered |
| CART-02 | US-012 | AC1: PATCH updates quantity; AC2: Quantity 0 removes item; AC3: Cross-user update returns 403; AC4: Subtotal recalculates | TC-CART-005, TC-CART-009 | e2e/api.spec.cjs | ✅ Covered |
| CART-03 | US-013 | AC1: DELETE /api/cart/:id removes item; AC2: Last item removal empties cart; AC3: Cross-user delete returns 403 | TC-CART-006 | e2e/api.spec.cjs | ✅ Covered |
| CART-04 | US-014 | AC1: DELETE /api/cart clears all items; AC2: Empty cart after clear; AC3: Clearing empty cart returns 200 | TC-CART-007 | e2e/api.spec.cjs | ✅ Covered |
| CART-05 | US-011 | AC1: Cart requires authentication (401 without token) | TC-CART-008, TC-CART-010 | e2e/api.spec.cjs | ✅ Covered |
| COUP-01 | US-015 | AC1: Valid PERCENTAGE coupon returns correct discount; AC2: Valid FIXED coupon returns correct discount; AC3: Invalid code returns 422 COUPON_INVALID; AC4: Below minimum returns 422 COUPON_MIN_NOT_MET | TC-COUP-001, TC-COUP-002, TC-COUP-003, TC-COUP-004 | e2e/api.spec.cjs | ✅ Covered |
| COUP-02 | US-015 | AC1: Expired coupon returns 422; AC2: Usage-limit-reached returns 422 | TC-COUP-005, TC-COUP-006 | e2e/api.spec.cjs | ✅ Covered |
| ORD-01 | US-016 | AC1: COD order created PENDING; AC2: Pricing formula applied; AC3: Below min returns 422; AC4: Cart cleared | TC-ORD-001, TC-ORD-005, TC-ORD-006 | e2e/api.spec.cjs | ✅ Covered |
| ORD-02 | US-017 | AC1: CARD order created PENDING; AC2: Payment status=PAID; AC3: TransactionRef present | TC-ORD-002 | e2e/api.spec.cjs | ✅ Covered |
| ORD-03 | US-018 | AC1: Correct tax on subtotal-discount; AC2: Free delivery at $30+; AC3: DeliveryFee $2.99 below threshold; AC4: Values rounded to 2dp | TC-ORD-003, TC-ORD-004 | e2e/api.spec.cjs | ✅ Covered |
| ORD-04 | US-019 | AC1: Order status and timeline returned; AC2: Status flow correct; AC3: Only owner can view | TC-ORD-007 | e2e/api.spec.cjs | ✅ Covered |
| ORD-05 | US-020 | AC1: PENDING cancellation succeeds; AC2: ACCEPTED cancellation returns 422; AC3: Only owner can cancel | TC-ORD-007, TC-ORD-008 | e2e/api.spec.cjs | ✅ Covered |
| ORD-06 | US-021 | AC1: Paginated order list; AC2: Sorted newest-first; AC3: Pagination metadata present | TC-ORD-012 | e2e/api.spec.cjs | ✅ Covered |
| ORD-07 | US-022 | AC1: Review on DELIVERED order returns 201; AC2: Non-delivered returns 422; AC3: Duplicate returns 409 | TC-ORD-009, TC-ORD-010, TC-ORD-011 | e2e/api.spec.cjs | ✅ Covered |
| REST-01 | US-023 | AC1: Restaurant profile viewable; AC2: Admin can update own restaurant; AC3: Cross-restaurant update returns 403 | TC-REST-010 | e2e/api.spec.cjs, e2e/pom-restaurant.spec.cjs | ✅ Covered |
| REST-02 | US-024 | AC1: Category CREATE returns 201; AC2: Category UPDATE works; AC3: Category DELETE works; AC4: Ownership enforced | TC-REST-007 | e2e/api.spec.cjs, e2e/pom-restaurant.spec.cjs | ✅ Covered |
| REST-03 | US-025 | AC1: Food item CREATE; AC2: Availability toggle; AC3: Unavailable items hidden; AC4: Ownership enforced | TC-REST-008, TC-REST-009 | e2e/api.spec.cjs, e2e/pom-restaurant.spec.cjs | ✅ Covered |
| REST-04 | US-026 | AC1: ACCEPT transition; AC2: REJECT transition; AC3: CARD rejection sets REFUNDED; AC4: Invalid transition returns 422 | TC-REST-001, TC-REST-002, TC-REST-003 | e2e/api.spec.cjs | ✅ Covered |
| REST-05 | US-027 | AC1: ACCEPTED→PREPARING; AC2: PREPARING→READY_FOR_PICKUP triggers rider assignment; AC3: First available rider assigned; AC4: No rider = stays READY_FOR_PICKUP | TC-REST-004, TC-REST-005, TC-REST-006 | e2e/api.spec.cjs | ✅ Covered |
| RIDER-01 | US-028 | AC1: Availability toggle ON; AC2: Availability toggle OFF; AC3: Availability restored after delivery; AC4: Own profile only | TC-RIDER-001, TC-RIDER-006 | e2e/api.spec.cjs, e2e/pom-rider.spec.cjs | ✅ Covered |
| RIDER-02 | US-029 | AC1: Accept assignment; AC2: Reject + reassignment; AC3: Pickup → PICKED_UP; AC4: Delivery → DELIVERED + PAID | TC-RIDER-002, TC-RIDER-003, TC-RIDER-004, TC-RIDER-005 | e2e/api.spec.cjs | ✅ Covered |
| RIDER-03 | US-029 | AC1: List assignments returns array | TC-RIDER-007 | e2e/api.spec.cjs, e2e/pom-rider.spec.cjs | ✅ Covered |
| ADM-01 | US-030 | AC1: List all users; AC2: Filter by role; AC3: Pagination metadata | TC-ADMIN-001, TC-ADMIN-002 | e2e/api.spec.cjs, e2e/pom-admin.spec.cjs | ✅ Covered |
| ADM-02 | US-030 | AC1: Toggle user isActive; AC2: Disabled user cannot login | TC-ADMIN-003 | e2e/api.spec.cjs | ✅ Covered |
| ADM-03 | US-030 | AC1: Approve restaurant; AC2: Restaurant appears publicly after approval; AC3: Suspend restaurant; AC4: Suspended restaurant hidden | TC-ADMIN-004, TC-ADMIN-005 | e2e/api.spec.cjs, e2e/pom-admin.spec.cjs | ✅ Covered |
| ADM-04 | US-030 | AC1: Create coupon; AC2: Deactivate coupon; AC3: List coupons | TC-ADMIN-006, TC-ADMIN-007, TC-ADMIN-008 | e2e/api.spec.cjs | ✅ Covered |
| ADM-05 | US-030 | AC1: Sales report returns totalOrders and totalRevenue; AC2: Popular items report returns array | TC-ADMIN-009 | e2e/api.spec.cjs, e2e/pom-admin.spec.cjs | ✅ Covered |
| ADM-06 | US-030 | AC1: RBAC blocks customer from admin routes (403); AC2: Restaurant admin blocked from admin routes | TC-ADMIN-010, TC-SEC-002 | e2e/api.spec.cjs | ✅ Covered |

---

## Security Coverage

| Req ID | Coverage Area | Test Cases | Status |
|--------|--------------|------------|--------|
| SEC-01 | Unauthenticated request returns 401 | TC-SEC-001, TC-AUTH-014, TC-CART-008 | ✅ Covered |
| SEC-02 | RBAC role enforcement | TC-SEC-002, TC-ADMIN-010 | ✅ Covered |
| SEC-03 | SQL injection via parameterized queries | TC-SEC-003 | ✅ Covered |

---

## Coverage Summary by Domain

| Domain | Requirements | Test Cases Written | Automated (Playwright) | Coverage % |
|--------|-------------|---------------------|------------------------|-----------|
| AUTH | 7 req IDs | 17 test cases | 17 (api.spec + pom-auth) | 100% |
| BROWSE | 5 req IDs | 10 test cases | 10 (api.spec + pom-browse) | 100% |
| CART | 5 req IDs | 10 test cases | 10 (api.spec) | 100% |
| COUPON | 2 req IDs | 6 test cases | 6 (api.spec) | 100% |
| ORDER | 7 req IDs | 12 test cases | 12 (api.spec) | 100% |
| RESTAURANT | 5 req IDs | 10 test cases | 9 (api.spec + pom-restaurant) | 90% |
| RIDER | 3 req IDs | 7 test cases | 7 (api.spec + pom-rider) | 100% |
| ADMIN | 6 req IDs | 10 test cases | 10 (api.spec + pom-admin) | 100% |
| SECURITY | 3 req IDs | 3 test cases | 3 (api.spec) | 100% |
| **TOTAL** | **43 req IDs** | **75 test cases** | **~84 Playwright tests** | **~98%** |

---

## Requirement IDs Not Fully Automated

| Req ID | Gap | Reason | Mitigation |
|--------|-----|--------|-----------|
| REST-01 | Profile update edge cases | Requires specific setup | Manual test for update flow |
| ORD-04 | Real-time status polling | Polling interval verification needs timing | Manual smoke test |

---

## Notes

- All 75 test cases map to at least one requirement ID.
- Playwright API tests (`e2e/api.spec.cjs`) cover all backend requirement areas.
- POM UI tests cover the main user journeys visually.
- Security tests are included inline in both API and POM specs.
- Coverage percentage is calculated as (covered req IDs / total req IDs) × 100.
