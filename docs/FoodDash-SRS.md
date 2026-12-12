# Software Requirements Specification (SRS)
## FoodDash — Food Delivery Application

**Document ID:** `FD-SRS-1.0`  
**Version:** 1.0  
**Date:** 2026-12-12  
**Standard:** ISO/IEC/IEEE 29148 (aligned with EARS acceptance criteria)  
**Repository:** https://github.com/KHADEEJAH123/fooddash-app  
**Live Frontend:** https://fooddash-frontend-a5wb.onrender.com  
**Live API:** https://fooddash-api-03lv.onrender.com/api  

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional, behavioral, interface, and non-functional requirements for **FoodDash**, a multi-role online food ordering and delivery web platform.

### 1.2 Scope
FoodDash connects **Customers**, **Restaurant Admins**, **Delivery Riders**, and **Super Admins** across a React single-page application and an Express/PostgreSQL REST API. The platform supports browsing approved restaurants, single-restaurant cart management, coupon discounts, simulated Card and Cash-on-Delivery checkout, automated rider assignment, real-time order tracking, customer reviews, transactional email notifications (Gmail SMTP and Brevo HTTPS API), and platform administration.

### 1.3 Definitions & Acronyms
| Term | Definition |
|---|---|
| **EARS** | Easy Approach to Requirements Syntax (`WHEN ... THE System SHALL ...`) |
| **JWT** | JSON Web Token (15-minute access token, 7-day refresh token) |
| **RBAC** | Role-Based Access Control (`CUSTOMER`, `RESTAURANT_ADMIN`, `RIDER`, `SUPER_ADMIN`) |
| **RTM** | Requirements Traceability Matrix |
| **COD** | Cash on Delivery payment method |

---

## 2. Overall Description

### 2.1 User Roles
1. **Customer (`CUSTOMER`):** Registers/logs in, browses and filters approved restaurants, manages delivery addresses, builds a cart, applies coupons, places/cancels orders, tracks order progress, and submits reviews on delivered orders.
2. **Restaurant Admin (`RESTAURANT_ADMIN`):** Manages restaurant profile, menu categories, and food item availability; accepts or rejects `PENDING` orders and progresses orders through preparation to `READY_FOR_PICKUP`.
3. **Delivery Rider (`RIDER`):** Toggles availability (`isAvailable`), accepts/rejects delivery assignments, confirms pickup (`PICKED_UP`), and marks orders delivered (`DELIVERED`).
4. **Super Admin (`SUPER_ADMIN`):** Manages users (enable/disable), approves or suspends restaurants, manages discount coupons, views sales & popular-item analytics, and verifies email/SMTP delivery health.

### 2.2 Fixed Business Rules
| Rule | Value |
|---|---|
| Minimum order subtotal (after discount) | `$10.00` |
| Standard delivery fee | `$2.99` |
| Free delivery threshold | Subtotal `>= $30.00` (`$0.00` delivery fee) |
| Tax rate | `10%` applied to `(subtotal - discount)` |
| Total formula | `subtotal - discount + taxAmount + deliveryFee` (rounded to 2 decimal places) |
| Order cancellation | Allowed only while status is `PENDING` |
| Rider assignment | Automatic assignment to first available rider upon `READY_FOR_PICKUP` |
| Cart scope | Single restaurant per cart (cross-restaurant add returns HTTP `409`) |

---

## 3. System Architecture & Interfaces

- **Frontend Tier:** React 19, Vite 8, Tailwind CSS 4, React Router v7, Axios (`frontend/src/api/client.js` with automatic JWT refresh).
- **Backend Tier:** Node.js, Express 5, Zod request validation, JWT auth middleware, RBAC middleware, `AppError` envelope handler, Nodemailer + Brevo HTTPS API (`backend/src/services/emailService.js`).
- **Database Tier:** PostgreSQL 15 managed via Prisma 7 (`@prisma/adapter-pg`), 19 relational models defined in `backend/prisma/schema.prisma`.
- **Hosting & CI:** Deployed on Render (`fooddash-frontend`, `fooddash-api`, `fooddash-db`) with GitHub Actions CI.

---

## 4. Functional Requirements

| Req ID | User Story | Priority | Summary | Automated Coverage |
|---|---|---|---|---|
| `AUTH-01` | `US-001` | Critical | Customer registration with bcrypt (12 rounds) and JWT issuance; `409 EMAIL_EXISTS` on duplicate | `e2e/api.spec.cjs` |
| `AUTH-02` | `US-002` | Critical | Role-based login with JWT access/refresh tokens; `401`/`403` for invalid or disabled accounts | `e2e/api.spec.cjs`, `e2e/pom-auth.spec.cjs` |
| `AUTH-03` | `US-003` | Critical | Session refresh via 7-day refresh token | `e2e/api.spec.cjs` |
| `AUTH-04` | `US-004` | High | Logout session clearing and redirect | `e2e/pom-auth.spec.cjs` |
| `AUTH-05` | `US-005` | High | Authenticated password change with current-password verification | `e2e/api.spec.cjs` |
| `AUTH-06`–`07` | `US-002` | Critical | Bearer authentication enforcement and role-specific dashboard redirects | `e2e/api.spec.cjs`, `e2e/pom-auth.spec.cjs` |
| `BROWSE-01` | `US-006` | Critical | Public paginated listing of active, approved restaurants | `e2e/api.spec.cjs`, `e2e/pom-browse.spec.cjs` |
| `BROWSE-02` | `US-007` | High | Case-insensitive restaurant search | `e2e/api.spec.cjs`, `e2e/pom-browse.spec.cjs` |
| `BROWSE-03` | `US-008` | High | Filter restaurants by cuisine type | `e2e/api.spec.cjs`, `e2e/pom-browse.spec.cjs` |
| `BROWSE-04`–`05` | `US-009`–`010` | Critical | Public restaurant profile & menu by category, hiding unavailable items | `e2e/api.spec.cjs`, `e2e/pom-browse.spec.cjs` |
| `CART-01`–`05` | `US-011`–`014` | Critical | Add/update/remove/clear cart items, quantity merge, single-restaurant enforcement (`409`) | `e2e/api.spec.cjs`, `e2e/pom-order-flow.spec.cjs` |
| `COUP-01`–`02` | `US-015` | High | Validate `PERCENTAGE` & `FIXED` coupons, minimum spend, expiry, and usage limits | `e2e/api.spec.cjs`, `e2e/pom-order-flow.spec.cjs` |
| `ORD-01`–`03` | `US-016`–`018` | Critical | Place COD & simulated Card orders with tax, delivery fee, and stock decrement | `e2e/api.spec.cjs`, `e2e/pom-order-flow.spec.cjs` |
| `ORD-04`–`06` | `US-019`–`021` | High | Order status timeline tracking, `PENDING`-only cancellation, and paginated history | `e2e/api.spec.cjs`, `e2e/pom-order-flow.spec.cjs` |
| `ORD-07` | `US-022` | Medium | Customer star rating (1–5) & comment on `DELIVERED` orders (`409` on duplicate) | `e2e/pom-order-flow.spec.cjs` |
| `REST-01`–`03` | `US-023`–`025` | High | Restaurant profile, category CRUD, and food item availability management | `e2e/api.spec.cjs`, `e2e/pom-restaurant.spec.cjs` |
| `REST-04`–`05` | `US-026`–`027` | Critical | Accept/reject (`REFUNDED` on Card), `PREPARING`, `READY_FOR_PICKUP` + auto rider assign | `e2e/pom-order-flow.spec.cjs` |
| `RIDER-01`–`03` | `US-028`–`029` | Critical | Rider online/offline toggle, accept/reject assignment, pickup, delivery (`PAID` on COD) | `e2e/api.spec.cjs`, `e2e/pom-rider.spec.cjs`, `e2e/pom-order-flow.spec.cjs` |
| `ADM-01`–`06` | `US-030` | Critical | User management, restaurant approval/suspension, coupon CRUD, sales reports, RBAC | `e2e/api.spec.cjs`, `e2e/pom-admin.spec.cjs` |
| `NOTIF-01` | `US-001`–`029` | High | Non-blocking welcome, order confirmation, and order status emails (SMTP / Brevo API) | `backend/tests/emailService.test.js` |

---

## 5. Order & Delivery State Machine

```
[Cart] --(Place Order)--> PENDING
PENDING --(Customer Cancel)--> CANCELLED (Card payment -> REFUNDED)
PENDING --(Restaurant Reject)--> REJECTED (Card payment -> REFUNDED)
PENDING --(Restaurant Accept)--> ACCEPTED
ACCEPTED --(Start Prep)--> PREPARING
PREPARING --(Ready)--> READY_FOR_PICKUP  [Auto-assigns first available Rider]
READY_FOR_PICKUP --(Rider Pickup)--> PICKED_UP
PICKED_UP --(Rider Deliver)--> DELIVERED (COD payment -> PAID; Rider available -> true)
```

---

## 6. Non-Functional Requirements

| Category | Requirement | Implementation |
|---|---|---|
| **Security (`SEC-01`)** | Reject unauthenticated access to protected routes with HTTP `401` | `authenticate` JWT middleware |
| **Security (`SEC-02`)** | Enforce strict role access (`403 Forbidden`) across Customer, Restaurant, Rider, Admin routes | `requireRole` RBAC middleware |
| **Security (`SEC-03`)** | Prevent SQL injection and XSS/header exposure | Prisma parameterized queries, Zod schemas, Helmet, strict CORS (`FRONTEND_URL`), `bcrypt` (12 rounds) |
| **Availability & Rate Limiting** | Protect API against abuse while supporting E2E verification | Express `trust proxy = 1`, `express-rate-limit` (`2000 req / 15 min`), `/api/health` DB check |
| **Maintainability** | Layered architecture & POM test isolation | Services separate from Express routes; 7 Page Object Model classes in `e2e/pages/` |

---

## 7. Verification & Traceability Summary

- **Jira Project (`FOOD`):** 123 tracked items (7 Domain Workstreams, 30 User Stories, 86 Test Case Sub-tasks including `TC-E2E-001`), all verified `Done`.
- **Live Render E2E Verification:** 77 Playwright tests passing against production (`44` API + `33` Chromium UI POM tests including full end-to-end ordering lifecycle).
- **Backend Unit Tests:** `emailService.test.js` passing (`4/4` tests).
- **Open Defects:** `0`.
