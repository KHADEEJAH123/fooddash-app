# Defect Report

**Project:** FoodDash Food Delivery Application  
**Report Date:** 2026-12-06  
**Total Open:** 0 | **Total Resolved:** 2

---

## Summary

| Severity | Open | Resolved |
|----------|------|----------|
| Critical | 0 | 0 |
| High | 0 | 2 |
| Medium | 0 | 0 |
| Low | 0 | 0 |
| **Total** | **0** | **2** |

✅ **No open defects.** All 72 automated tests pass.

---

## DEF-001 — Validation Returns HTTP 500 Instead of 400

| Field | Value |
|-------|-------|
| ID | DEF-001 |
| Severity | High |
| Status | ✅ Resolved |
| Component | `backend/src/middleware/validate.js` |
| Detected By | TC-AUTH-003: `short password returns 400` |
| Detected Date | 2026-12-05 |
| Resolved Date | 2026-12-05 |
| Resolved By | Backend middleware fix |

### Symptom

Test `TC-AUTH-003` sent a registration request with a password shorter than 8 characters and expected an HTTP 400 response with error code `VALIDATION_ERROR`. Instead, the server returned HTTP 500.

### Steps to Reproduce

```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "firstName": "A",
  "lastName": "B",
  "email": "short@example.com",
  "password": "short",
  "phone": "5559990003"
}
```

**Expected:** `HTTP 400` with body `{ "error": { "code": "VALIDATION_ERROR", "details": [...] } }`  
**Actual:** `HTTP 500` Internal Server Error

### Root Cause

Zod v4 changed the error object structure. In Zod v3 the validation result exposed errors at `result.error.errors` (an array of `ZodIssue` objects). Zod v4 moved to `result.error.issues`. The `validate.js` middleware was written against the v3 API, so after upgrading it referenced `result.error.errors`, which returned `undefined` in v4. Attempting to call `.map()` on `undefined` threw a runtime `TypeError`, which the global error handler caught and returned as HTTP 500.

### Fix Applied

**File:** `backend/src/middleware/validate.js`

```js
// BEFORE (Zod v3 — broken on v4)
const details = result.error.errors.map(e => ({
  field: e.path.join('.'),
  message: e.message,
}));

// AFTER (compatible with Zod v3 and v4)
const rawIssues = result.error.issues ?? result.error.errors ?? [];
const details = rawIssues.map(e => ({
  field: e.path.join('.'),
  message: e.message,
}));
```

The nullish coalescing chain first tries `result.error.issues` (Zod v4), falls back to `result.error.errors` (Zod v3), and falls back to an empty array as a last resort so `.map()` never receives `undefined`.

### Verification

After the fix, `TC-AUTH-003` returns HTTP 400 with:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "password", "message": "String must contain at least 8 character(s)" }
    ]
  }
}
```

Test now passes. All other validation-dependent tests continue to pass (TC-AUTH-001, TC-AUTH-002, regression confirmed).

---

## DEF-002 — Admin Coupon List Returns HTTP 500

| Field | Value |
|-------|-------|
| ID | DEF-002 |
| Severity | High |
| Status | ✅ Resolved |
| Component | `backend/src/services/adminService.js` |
| Detected By | TC-ADMIN-008: `list coupons` |
| Detected Date | 2026-12-05 |
| Resolved Date | 2026-12-05 |
| Resolved By | Backend service fix |

### Symptom

Test `TC-ADMIN-008` called `GET /api/admin/coupons` with an admin JWT and expected HTTP 200 with a paginated list of coupons. Instead, the server returned HTTP 500.

### Steps to Reproduce

```http
GET http://localhost:5000/api/admin/coupons
Authorization: Bearer <admin-token>
```

**Expected:** `HTTP 200` with body `{ "data": { "data": [...], "pagination": { "total": 5, ... } } }`  
**Actual:** `HTTP 500` Internal Server Error

### Root Cause

`adminService.listCoupons()` passed `orderBy: { createdAt: 'desc' }` to `prisma.coupon.findMany()`. The `Coupon` model in `prisma/schema.prisma` has no `createdAt` field — its fields are `id`, `code`, `type`, `value`, `minOrderAmount`, `maxUses`, `usedCount`, `expiresAt`, and `isActive`. When Prisma attempted to construct the SQL `ORDER BY` clause with a column that does not exist in the table, it threw a runtime validation error, which the global error handler caught and returned as HTTP 500.

### Prisma Schema Reference

```prisma
model Coupon {
  id             Int           @id @default(autoincrement())
  code           String        @unique
  type           CouponType
  value          Decimal       @db.Decimal(10, 2)
  minOrderAmount Decimal       @default(0.00) @db.Decimal(10, 2)
  maxUses        Int?
  usedCount      Int           @default(0)
  expiresAt      DateTime?
  isActive       Boolean       @default(true)
  orders         Order[]
  usages         CouponUsage[]
}
```

There is no `createdAt` on `Coupon`. The `@default(autoincrement())` integer `id` is the only field suitable for stable ordering.

### Fix Applied

**File:** `backend/src/services/adminService.js`

```js
// BEFORE — references a non-existent field
const coupons = await prisma.coupon.findMany({
  where,
  skip,
  take: pageSize,
  orderBy: { createdAt: 'desc' },
});

// AFTER — orders by primary key (insertion order)
const coupons = await prisma.coupon.findMany({
  where,
  skip,
  take: pageSize,
  orderBy: { id: 'desc' },
});
```

### Verification

After the fix, `TC-ADMIN-008` returns HTTP 200 with all 5 seeded coupons (`SAVE10`, `FLAT5`, `WELCOME20`, `FREESHIP`, `BIGDEAL`) and correct pagination metadata:

```json
{
  "success": true,
  "data": {
    "data": [ ... ],
    "pagination": {
      "total": 5,
      "page": 1,
      "pageSize": 20,
      "totalPages": 1
    }
  }
}
```

Test now passes. Admin user management and restaurant list endpoints that use similar pagination patterns were also reviewed and confirmed correct — they already ordered by `id`.

---

## Prevention Measures

| Practice | Implementation |
|----------|---------------|
| Automated regression | Both fixes are covered by api.spec.cjs tests that run on every execution |
| Zod version awareness | validate.js now handles both v3 (`.errors`) and v4 (`.issues`) API shapes |
| Prisma schema review | Before adding `orderBy`, verify the field exists in `prisma/schema.prisma` |
| `retries: 0` in config | Failures surface immediately without silent masking via retries |
| Rate limit tuning | Dev: 2000 req / 15 min prevents spurious HTTP 429 errors during test runs |
| `workers: 1` | Sequential test execution prevents concurrency-induced false failures |

---

## Severity Classification

| Level | Definition | Examples |
|-------|-----------|---------|
| **Critical** | Service unavailable; core flow broken for all users | Server won't start, auth completely broken |
| **High** | Feature broken; test fails with 5xx or wrong 4xx | HTTP 500 when 400/200 expected |
| **Medium** | Feature partially broken; workaround exists | Wrong data returned, pagination off by one |
| **Low** | Cosmetic or minor; no functional impact | Typo in error message, extra whitespace in JSON |

Both defects were classified **High** because they caused API endpoints to return HTTP 500, which prevents automated tests from passing and would block end users from completing core workflows (registration validation and admin coupon management).
