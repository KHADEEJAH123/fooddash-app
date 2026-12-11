# Implementation Plan: Food Delivery Application — Foundation

## Overview

This plan converts the foundation spec into a sequence of concrete coding tasks. Each task is independently executable, leaves the application in a runnable state, and builds directly on what preceded it. Backend tasks (1–15) are completed first to establish a fully tested API layer, followed by frontend tasks (16–23) that consume it, and finally deployment scripts and documentation (24). Unit and integration tests are co-located with each implementation task rather than deferred. Tasks marked with `*` are optional and may be skipped for a faster MVP.

## Tasks

- [x] 1. Project Bootstrap & Configuration
  _Requirements: AUTH-01 (infrastructure foundation)_
  - [x] 1.1 Create the `backend/` directory and run `npm init -y` inside it, then install production dependencies: `express prisma @prisma/client zod bcryptjs jsonwebtoken cors helmet express-rate-limit dotenv uuid`
  - [x] 1.2 Install backend dev dependencies: `jest supertest @types/jest babel-jest @babel/core @babel/preset-env nodemon`
  - [x] 1.3 Scaffold the frontend by running `npm create vite@latest frontend -- --template react`, then install: `tailwindcss @tailwindcss/vite axios react-router-dom react-hot-toast lucide-react recharts`
  - [x] 1.4 Configure Tailwind CSS: create `frontend/tailwind.config.js` with content paths covering `./src/**/*.{js,jsx}`, and add the Tailwind directives (`@tailwind base`, `@tailwind components`, `@tailwind utilities`) to `frontend/src/index.css`
  - [x] 1.5 Create the backend folder structure: `backend/src/routes/`, `backend/src/controllers/`, `backend/src/services/`, `backend/src/middleware/`, `backend/src/config/`, `backend/src/utils/`, `backend/tests/`
  - [x] 1.6 Create `backend/.babelrc` to enable Jest ES module support: `{"presets": [["@babel/preset-env", {"targets": {"node": "current"}}]]}`
  - [x] 1.7 Add Jest configuration to `backend/package.json` under a `"jest"` key with `"testEnvironment": "node"`, and add the script `"test": "jest --forceExit"`
  - [x] 1.8 Create `backend/.env.example` containing PORT=5000, DATABASE_URL, DATABASE_URL_TEST, JWT_SECRET, JWT_REFRESH_SECRET, FRONTEND_URL=http://localhost:3000, then copy it to `backend/.env` and fill in local values
  - [x] 1.9 Create a root `.gitignore` covering `node_modules`, `.env`, `dist`, `.DS_Store`, and `coverage`

- [x] 2. Database Schema & Migrations
  _Requirements: AUTH-01, CUS-03, CUS-06, ORD-01, RES-01, RID-01, ADM-01_
  - [x] 2.1 Create `prisma/schema.prisma` with the complete schema from the design document — all enums (Role, OrderStatus, PaymentMethod, PaymentStatus, CouponType) and all 19 models (User, CustomerProfile, RestaurantAdminProfile, RiderProfile, Restaurant, FoodCategory, FoodItem, DeliveryAddress, Cart, CartItem, Order, OrderItem, Payment, DeliveryAssignment, Coupon, CouponUsage, Review, TaxConfiguration, PlatformSetting) exactly as specified in design.md
  - [x] 2.2 Run `npx prisma init --datasource-provider postgresql` from the project root to generate the Prisma config, then replace the generated schema with the full schema written in 2.1
  - [x] 2.3 Run `npx prisma migrate dev --name init` to create and apply the initial migration
  - [x] 2.4 Verify the migration succeeded by running `npx prisma studio` momentarily and confirming all 19 tables are present

- [x] 3. Seed Data
  _Requirements: ADM-01, supports all roles_
  - [x] 3.1 Create `prisma/seed.js` with realistic seed data: 1 Super Admin (admin@foodapp.com / Admin@123), 2 Restaurant Admins each linked to a restaurant, Restaurant 1 "Burger Palace" (American cuisine, approved), Restaurant 2 "Sushi Garden" (Japanese cuisine, approved), 5 food categories and 12 food items spread across both restaurants, 2 Customers (customer1@test.com / Customer@123, customer2@test.com / Customer@123), 3 delivery addresses per customer, 2 Riders (rider1@test.com / Rider@123, rider2@test.com / Rider@123), 3 Coupons (SAVE10 — 10% off with $15 minimum, FLAT5 — $5 off with $20 minimum, WELCOME20 — 20% off with no minimum), 2 sample orders, and platform settings records
  - [x] 3.2 Add the seed script reference to `package.json` under the `"prisma"` key: `"seed": "node prisma/seed.js"`
  - [x] 3.3 Run `npx prisma db seed` and verify it completes without errors
  - [x] 3.4 Log the count of each seeded entity to the console (users, restaurants, food items, coupons, orders) so the output serves as a quick verification summary

- [x] 4. Backend Foundation
  _Requirements: AUTH-05_
  - [x] 4.1 Create `backend/src/config/database.js` exporting a Prisma client singleton with a graceful shutdown handler that calls `prisma.$disconnect()` on SIGINT and SIGTERM
  - [x] 4.2 Create `backend/src/utils/errors.js` defining an `AppError` class that extends `Error` with `statusCode`, `code`, `message`, and `details` fields
  - [x] 4.3 Create `backend/src/utils/response.js` exporting `sendSuccess(res, data, statusCode=200)` and `sendError(res, error)` helpers that produce the standard envelope shapes `{success: true, data}` and `{success: false, error: {code, message, details}}`
  - [x] 4.4 Create `backend/src/utils/pricing.js` exporting `calculateDiscount(coupon, subtotal)` and `calculateOrderTotals(subtotal, discountAmount)`, with constants TAX_RATE=0.10, DELIVERY_FEE=2.99, FREE_DELIVERY_THRESHOLD=30.00, and MIN_ORDER=10.00
  - [x] 4.5 Create `backend/src/middleware/errorHandler.js` as a global Express error handler that maps `AppError` instances and Prisma errors to the standard response shape; log the full stack trace only in development
  - [x] 4.6 Create `backend/src/middleware/validate.js` exporting a `validate(schema)` middleware factory that calls `schema.safeParse(req.body)` and returns a 400 `VALIDATION_ERROR` with field details on failure
  - [x] 4.7 Create `backend/src/routes/health.js` exposing GET /api/health, which calls `prisma.$queryRaw` SELECT 1 and returns `{status: "ok", timestamp, database: "connected"}`
  - [x] 4.8 Create `backend/src/app.js` wiring up the Express application: helmet, cors (with FRONTEND_URL allowlist), rate-limit (100 req/15 min), JSON body parser, all route modules, and the errorHandler as the last middleware
  - [x] 4.9 Create `backend/src/server.js` that imports `app` and starts listening on `process.env.PORT || 5000`, logging the port on startup
  - [x] 4.10 Write Jest + Supertest tests in `backend/tests/health.test.js`: verify GET /api/health returns 200 with `{status: "ok", database: "connected"}`; verify the global error handler returns `{success: false, error: {code, message}}` on a simulated 500

- [x] 5. Authentication Backend
  _Requirements: AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05, AUTH-06_
  - [x] 5.1 Create `backend/src/middleware/auth.js` that extracts the Bearer token from the `Authorization` header, verifies it with `jwt.verify(token, process.env.JWT_SECRET)`, attaches `req.user = {id, email, role}` to the request, and throws `AppError(401, 'AUTHENTICATION_REQUIRED')` on any failure
  - [x] 5.2 Create `backend/src/middleware/rbac.js` exporting a `requireRole(...roles)` factory that returns middleware throwing `AppError(403, 'FORBIDDEN')` if `req.user.role` is not in the allowed roles list
  - [x] 5.3 Create `backend/src/services/authService.js` with `register`, `login`, `refresh`, and `changePassword` methods; `register` hashes passwords with bcrypt at 12 rounds, creates a User record and the appropriate role-specific profile, then signs an access token (15m expiry) and a refresh token (7d expiry); `login` verifies the password and checks `isActive`; `refresh` verifies using `JWT_REFRESH_SECRET`
  - [x] 5.4 Create `backend/src/routes/auth.js` defining Zod validation schemas for each endpoint and mounting all auth routes: POST /register, POST /login, POST /logout, POST /refresh, PUT /password
  - [x] 5.5 Create `backend/src/controllers/authController.js` as thin wrappers that call the corresponding `authService` methods and return results via `sendSuccess`
  - [x] 5.6 Write Jest unit tests in `backend/tests/auth.test.js` covering: successful registration returns tokens and user object without `passwordHash`; duplicate email returns 409; invalid input body returns 400 VALIDATION_ERROR; successful login; wrong password returns 401; inactive account returns 403; valid refresh token returns new access token; `changePassword` succeeds with correct current password and returns 400 with wrong current password
  - [x] 5.7 Write Supertest API integration tests in `backend/tests/auth.api.test.js` for all five auth endpoints, verifying HTTP status codes and response shapes against the design specification

- [x] 6. Customer Profile & Addresses Backend
  _Requirements: CUS-01, CUS-02, CUS-03_
  - [x] 6.1 Create `backend/src/services/customerService.js` with `getProfile`, `updateProfile`, `getAddresses`, `createAddress` (enforcing single-default constraint), `updateAddress` (with ownership check), and `deleteAddress` (with ownership check)
  - [x] 6.2 Create `backend/src/routes/customers.js` with Zod validation schemas and routes: GET /profile, PUT /profile, GET /addresses, POST /addresses, PUT /addresses/:id, DELETE /addresses/:id
  - [x] 6.3 Create `backend/src/controllers/customerController.js` as thin wrappers calling `customerService` methods and returning results via `sendSuccess`
  - [x] 6.4 Wire the `/api/customers` router into `app.js` protected by both `auth` and `requireRole('CUSTOMER')` middleware
  - [x] 6.5 Write Jest tests covering: profile retrieval and update; address CRUD lifecycle; isDefault uniqueness (setting a new default clears the old one); ownership enforcement returning 403 when a customer attempts to modify another customer's address

- [x] 7. Restaurant Browse Backend (Public Routes)
  _Requirements: CUS-04, CUS-05_
  - [x] 7.1 Create `backend/src/services/restaurantService.js` with `listRestaurants` (supporting name search, cuisineType filter, and pagination), `getRestaurant` (returns 404 if not found or not active/approved), and `getMenu` (returns active categories with only available food items)
  - [x] 7.2 Create the public section of `backend/src/routes/restaurants.js` with three unauthenticated routes: GET /, GET /:id, GET /:id/menu
  - [x] 7.3 Write Jest tests covering: search by restaurant name returns matching results; filter by cuisineType returns only matching restaurants; pagination returns the correct page and total; request for an unknown restaurant ID returns 404; menu endpoint excludes unavailable items; search with no matches returns 200 with an empty array

- [x] 8. Restaurant Admin Management Backend
  _Requirements: RES-01, RES-02, RES-03, RES-04_
  - [x] 8.1 Extend `restaurantService.js` with `updateRestaurant`, `createCategory`, `listCategories`, `updateCategory`, `deleteCategory` (soft delete via `isActive=false`), `createItem`, `updateItem`, `deleteItem` (soft delete), and `setAvailability` — each verifying restaurant ownership through the caller's `RestaurantAdminProfile`
  - [x] 8.2 Create `backend/src/routes/restaurantAdmin.js` with RESTAURANT_ADMIN-protected routes: PUT /:id, GET /:id/categories, POST /:id/categories, PUT /:id/categories/:catId, DELETE /:id/categories/:catId, POST /:id/items, PUT /:id/items/:itemId, DELETE /:id/items/:itemId, PATCH /:id/items/:itemId/availability
  - [x] 8.3 Merge the restaurant admin routes into the main restaurants router so public and admin paths share the `/api/restaurants` prefix
  - [x] 8.4 Write Jest tests covering: ownership enforcement (403 when a restaurant admin targets another restaurant); category create, update, and soft delete; item create, update, and soft delete; availability toggle updates `isAvailable` correctly

- [x] 9. Cart Backend
  _Requirements: CUS-06, CUS-07_
  - [x] 9.1 Create `backend/src/services/cartService.js` with `getCart` (returns items with computed subtotal and itemCount), `addItem` (validates item exists and `isAvailable`, checks `restaurantId` match against existing cart items, upserts `CartItem` quantity, sets `Cart.restaurantId`), `updateItem` (ownership check), `removeItem` (ownership check, resets `Cart.restaurantId` if the last item is removed), and `clearCart`
  - [x] 9.2 Create `backend/src/routes/cart.js` with CUSTOMER-protected routes: GET /, POST /, PUT /items/:itemId, DELETE /items/:itemId, DELETE /
  - [x] 9.3 Write Jest tests covering: successfully adding an item; adding an item from a different restaurant returns 422 CART_RESTAURANT_MISMATCH; adding the same item twice increments quantity; updating quantity; removing an item; clearing the cart; adding an unavailable item returns 422 ITEM_UNAVAILABLE

- [x] 10. Coupon Validation Backend
  _Requirements: CUS-08_
  - [x] 10.1 Create `backend/src/services/couponService.js` with `validateCoupon({code, subtotal})` that checks `isActive`, `expiresAt`, `minOrderAmount`, and `maxUses`, then calculates the discount for PERCENTAGE and FIXED coupon types
  - [x] 10.2 Create `backend/src/routes/coupons.js` with a single CUSTOMER-protected route: POST /validate
  - [x] 10.3 Write Jest tests covering: valid PERCENTAGE coupon returns correct discount; valid FIXED coupon returns correct discount (capped at subtotal); inactive coupon returns 422 COUPON_INVALID; expired coupon returns 422 COUPON_EXPIRED; subtotal below minimum returns 422 COUPON_MIN_NOT_MET with the minimum amount in the error details

- [x] 11. Order Placement & Management Backend
  _Requirements: CUS-09, CUS-10, ORD-01, ORD-03, ORD-05_
  - [x] 11.1 Create `backend/src/services/orderService.js` with `createOrder` (validates cart is non-empty and meets MIN_ORDER, runs a Prisma transaction that creates Order + OrderItem snapshot records, decrements `stockQuantity` where tracked and throws INSUFFICIENT_STOCK if it would go negative, sets `isAvailable=false` when stock reaches 0, clears the cart, creates a Payment record, increments coupon `usedCount` and creates a CouponUsage record), `getOrder` (with ownership check), `listOrders` (paginated, descending), and `cancelOrder` (PENDING status only, marks CARD payments as REFUNDED)
  - [x] 11.2 Create `backend/src/routes/orders.js` with CUSTOMER-protected routes: POST /, GET /, GET /:id, POST /:id/cancel, POST /:id/review, POST /:id/payment
  - [x] 11.3 Create `backend/src/controllers/orderController.js` as thin wrappers calling `orderService` and returning results via `sendSuccess`
  - [x] 11.4 Write Jest tests covering: `createOrder` produces correct subtotal, 10% tax, delivery fee logic (waived at $30+), and total; coupon discount applied correctly; subtotal below $10 returns 422 ORDER_BELOW_MINIMUM; empty cart returns 422 CART_INVALID; stock quantity decremented correctly; stock reaching 0 auto-sets `isAvailable=false`; full transaction rolls back on error; `cancelOrder` transitions PENDING to CANCELLED; cancelling a non-PENDING order returns 422 CANNOT_CANCEL; CARD payment marked REFUNDED on cancel; `listOrders` pagination works; `getOrder` returns 403 for wrong customer

- [x] 12. Review Backend
  _Requirements: ORD-04_
  - [x] 12.1 Add `createReview(customerId, orderId, {rating, comment})` to `orderService.js`: verify order status is DELIVERED, check no existing review exists for this order, validate rating is between 1 and 5, then create the Review record
  - [x] 12.2 Wire the review handler into the existing POST /api/orders/:id/review route in the orders router
  - [x] 12.3 Write Jest tests covering: successfully creating a review on a DELIVERED order; attempting to review a non-DELIVERED order returns 422 REVIEW_NOT_ALLOWED; submitting a duplicate review returns 409 REVIEW_EXISTS; rating outside 1–5 range returns 400 VALIDATION_ERROR

- [x] 13. Restaurant Order Handling Backend
  _Requirements: RES-05, RES-06, RES-07, RES-08_
  - [x] 13.1 Create `backend/src/services/restaurantOrderService.js` with `listOrders` (filtered by the caller's `restaurantId` from their `RestaurantAdminProfile`, with optional status filter and pagination), `acceptOrder` (transitions PENDING to ACCEPTED with ownership verification), `rejectOrder` (transitions PENDING to REJECTED with ownership verification, marks CARD payments as REFUNDED), and `updateStatus` (enforces the state machine ACCEPTED to PREPARING to READY_FOR_PICKUP only; on READY_FOR_PICKUP: finds an available rider, creates a `DeliveryAssignment`, and sets the rider's `isAvailable=false`)
  - [x] 13.2 Create `backend/src/routes/restaurantAdmin/orders.js` with routes: GET /, POST /:id/accept, POST /:id/reject, POST /:id/status
  - [x] 13.3 Wire the restaurant orders router at `/api/restaurant/orders` with `auth` and `requireRole('RESTAURANT_ADMIN')` middleware
  - [x] 13.4 Write Jest tests covering: accept transitions PENDING to ACCEPTED; reject transitions PENDING to REJECTED; attempting an invalid status transition (e.g., ACCEPTED to DELIVERED) returns 422 INVALID_STATUS_TRANSITION; moving to READY_FOR_PICKUP auto-assigns an available rider and creates a DeliveryAssignment

- [x] 14. Rider Delivery Backend
  _Requirements: RID-01, RID-02, RID-03, RID-04, RID-05_
  - [x] 14.1 Create `backend/src/services/riderService.js` with `getProfile`, `setAvailability`, `listAssignments` (with associated order info), `acceptAssignment` (sets `acceptedAt`), `rejectAssignment` (sets status=REJECTED, sets rider `isAvailable=true`, triggers re-assignment to the next available rider), `confirmPickup` (sets `pickedUpAt`, transitions order to PICKED_UP), `confirmDelivered` (sets `deliveredAt`, sets assignment status=DELIVERED, transitions order to DELIVERED, marks CASH payments as PAID, sets rider `isAvailable=true`), and `getHistory` (paginated completed assignments)
  - [x] 14.2 Create `backend/src/routes/rider.js` with RIDER-protected routes: GET /profile, PATCH /profile, PATCH /profile/availability, GET /assignments, POST /assignments/:id/accept, POST /assignments/:id/reject, POST /assignments/:id/pickup, POST /assignments/:id/delivered, GET /history
  - [x] 14.3 Write Jest tests covering: the full delivery flow (assigned to accepted to picked_up to delivered); rider reject triggers re-assignment to the next available rider; COD payment is marked PAID when delivery is confirmed

- [x] 15. Admin Panel Backend
  _Requirements: ADM-01, ADM-02, ADM-03, ADM-04, ADM-05, ADM-06_
  - [x] 15.1 Create `backend/src/services/adminService.js` with `listUsers` (with role filter and pagination), `toggleUserActive`, `listRestaurants` (with approval status filter), `approveRestaurant`, `suspendRestaurant`, `getSettings` (returns key-value map), `updateSetting` (upsert), `listCoupons`, `createCoupon`, `updateCoupon`, `deactivateCoupon`, `listAllOrders` (with status/date/restaurant filters), `getSalesReport` (aggregates totalOrders and totalRevenue grouped by day), `getRestaurantReport` (order count, revenue, and average rating per restaurant), `getPopularItems` (top 20 by total quantity ordered), and `getRiderPerformance` (deliveries completed and average delivery time per rider)
  - [x] 15.2 Create `backend/src/routes/admin.js` mounting all admin endpoints under `/api/admin`, each protected by `auth` and `requireRole('SUPER_ADMIN')`
  - [x] 15.3 Write Jest tests covering: toggling user active/inactive returns the updated user; approving a restaurant sets `isApproved=true`; creating a coupon persists and returns the new record; updating a coupon updates the specified fields; deactivating a coupon sets `isActive=false`; `getSalesReport` returns an object with `totalOrders`, `totalRevenue`, and a `daily` array

- [x] 16. Frontend Foundation
  _Requirements: AUTH-01, AUTH-02, AUTH-05_
  - [x] 16.1 Configure `frontend/vite.config.js` to proxy all `/api` requests to `http://localhost:5000` so development fetches reach the backend without CORS issues
  - [x] 16.2 Create `frontend/src/api/client.js` as an Axios instance with `baseURL=/api`; add a request interceptor that reads the access token from `localStorage` and sets the `Authorization: Bearer` header; add a response interceptor that retries the original request once after calling POST /api/auth/refresh on a 401 response
  - [x] 16.3 Create `frontend/src/contexts/AuthContext.jsx` providing `{user, login, logout, loading}`; on mount it reads tokens from `localStorage` and decodes the JWT payload to populate `user`; `login` stores tokens and sets `user`; `logout` clears `localStorage` and resets `user` to null
  - [x] 16.4 Create `frontend/src/components/layout/Navbar.jsx` with a responsive navigation bar including the app logo, a "Restaurants" browse link, a cart icon with item-count badge, role-based links (My Orders for CUSTOMER, Dashboard for RESTAURANT_ADMIN/RIDER/SUPER_ADMIN), and either a login/register pair or a user dropdown depending on auth state
  - [x] 16.5 Create `frontend/src/components/layout/Footer.jsx` as a simple footer displaying the application name and navigation links
  - [x] 16.6 Create `frontend/src/components/common/ProtectedRoute.jsx` that redirects unauthenticated users to `/login`
  - [x] 16.7 Create `frontend/src/components/common/RoleRoute.jsx` that redirects authenticated users to `/` if their role does not match the required role prop
  - [x] 16.8 Create `frontend/src/components/common/LoadingSpinner.jsx` and `frontend/src/components/common/ErrorMessage.jsx` as reusable presentational components
  - [x] 16.9 Create `frontend/src/App.jsx` with React Router defining all application routes: /, /login, /register, /restaurants, /restaurants/:id, /cart, /checkout, /orders, /orders/:id, /restaurant/dashboard, /rider/dashboard, /admin/dashboard, /admin/users, /admin/restaurants, /admin/coupons, /admin/orders, /admin/reports, and /admin/settings
  - [x] 16.10 Create `frontend/src/pages/auth/Login.jsx` with an email/password form that calls POST /api/auth/login, stores the returned tokens in `localStorage`, updates `AuthContext`, and redirects the user to the appropriate dashboard based on their role
  - [x] 16.11 Create `frontend/src/pages/auth/Register.jsx` with fields for firstName, lastName, email, password, phone, and a role selector offering Customer, Restaurant Admin, and Rider options; on submit it calls POST /api/auth/register and redirects to login

- [x] 17. Restaurant Browse & Menu UI
  _Requirements: CUS-04, CUS-05_
  - [x] 17.1 Create `frontend/src/pages/customer/RestaurantList.jsx` displaying a grid of restaurant cards loaded from GET /api/restaurants; include a search bar for name filtering, cuisine-type filter chips, a loading skeleton state, and an empty state message when no results match
  - [x] 17.2 Create `frontend/src/components/restaurant/RestaurantCard.jsx` displaying the restaurant image, name, cuisine badge, delivery fee chip, and minimum order amount, with a hover shadow effect linking to the restaurant detail page
  - [x] 17.3 Create `frontend/src/pages/customer/RestaurantDetail.jsx` showing a restaurant header with cover image, description, and hours, followed by the menu loaded from GET /api/restaurants/:id/menu, grouped by category with sticky category navigation anchors
  - [x] 17.4 Create `frontend/src/components/restaurant/MenuItem.jsx` as a card showing the item image, name, description, price, and an "Add to Cart" button that calls `CartContext.addItem`

- [x] 18. Cart UI
  _Requirements: CUS-06, CUS-07, CUS-08_
  - [x] 18.1 Create `frontend/src/contexts/CartContext.jsx` that fetches cart state from GET /api/cart on mount and provides `{cart, addItem, updateItem, removeItem, clearCart, loading}`, keeping local state in sync with backend responses after each mutation
  - [x] 18.2 Create `frontend/src/pages/customer/Cart.jsx` displaying the list of cart items, the restaurant name, subtotal, a coupon input section, the delivery fee line (showing FREE when above the threshold), the tax line, the grand total, and a "Proceed to Checkout" button
  - [x] 18.3 Create `frontend/src/components/cart/CartItem.jsx` as a row displaying item name, unit price, a quantity stepper calling `updateItem` and `removeItem`, and the row subtotal
  - [x] 18.4 Create `frontend/src/components/cart/CouponInput.jsx` with a text input and Apply button that calls POST /api/coupons/validate, displays the discount amount on success, and shows an inline error message on failure

- [x] 19. Checkout & Order Confirmation UI
  _Requirements: CUS-09, ORD-05_
  - [x] 19.1 Create `frontend/src/pages/customer/Checkout.jsx` as a three-step checkout flow: Step 1 is address selection with an inline "Add New Address" form; Step 2 is payment method selection (COD or Card) with mock card fields clearly labeled "Simulated — no real charge"; Step 3 is an order review showing all line items, discounts, delivery fee, tax, and total, with a "Place Order" button that calls POST /api/orders and redirects to the confirmation page on success
  - [x] 19.2 Create `frontend/src/pages/customer/OrderConfirmation.jsx` as a success page displaying the order ID, current status badge, an estimated delivery note, and buttons to track the order and return to the restaurant list
  - [x] 19.3 Create `frontend/src/components/checkout/AddressPicker.jsx` as a list of selectable address cards with an inline form to add a new delivery address via POST /api/customers/addresses
  - [x] 19.4 Create `frontend/src/components/checkout/PaymentMethodPicker.jsx` with two selectable cards — "Cash on Delivery" and "Card (Simulated)" — where selecting Card reveals mock card input fields labeled as simulated

- [x] 20. Order History & Tracking UI
  _Requirements: CUS-10, ORD-02, ORD-03_
  - [x] 20.1 Create `frontend/src/pages/customer/OrderHistory.jsx` displaying a paginated list of orders loaded from GET /api/orders, each showing a status badge, restaurant name, total, date, and a link to the order detail page; include an empty state for customers with no orders
  - [x] 20.2 Create `frontend/src/pages/customer/OrderDetail.jsx` showing the full order info, items table, pricing breakdown, delivery address, a vertical status timeline with timestamps, a cancel button visible only when status is PENDING, a rate-and-review form visible only when status is DELIVERED and no review exists, and automatic polling every 5 seconds while the order is in an active status
  - [x] 20.3 Create `frontend/src/components/order/StatusBadge.jsx` as a colored pill badge mapping each OrderStatus value to a distinct background color
  - [x] 20.4 Create `frontend/src/components/order/StatusTimeline.jsx` as a vertical stepper showing all status steps in order, marking completed steps with a checkmark and the timestamp, the current step as active, and future steps as muted

- [x] 21. Restaurant Admin UI
  _Requirements: RES-01, RES-02, RES-03, RES-04, RES-05, RES-06, RES-07, RES-08_
  - [x] 21.1 Create `frontend/src/pages/restaurant/Dashboard.jsx` displaying stats cards for pending order count, today's revenue, and active item count; a live pending orders queue polling GET /api/restaurant/orders every 10 seconds; and Accept/Reject action buttons on each pending order card
  - [x] 21.2 Create `frontend/src/pages/restaurant/Orders.jsx` displaying all restaurant orders with status filter tabs (All, Pending, Accepted, Preparing, Ready, Completed), each order showing a summary card with item list and a status update dropdown
  - [x] 21.3 Create `frontend/src/pages/restaurant/MenuManager.jsx` with an accordion per food category, each containing a list of item rows with an availability toggle switch, Edit and Delete action buttons, and a form to add a new item; include an "Add Category" button at the top
  - [x] 21.4 Create `frontend/src/pages/restaurant/RestaurantSettings.jsx` with a form to edit the restaurant's name, description, cuisine type, opening/closing hours, and contact information, calling PUT /api/restaurants/:id on submit
  - [x] 21.5 Create `frontend/src/components/restaurant/OrderCard.jsx` as a card displaying customer name, item list summary, total amount, order timestamps, and contextual action buttons based on the current order status

- [x] 22. Rider UI
  _Requirements: RID-01, RID-02, RID-03, RID-04, RID-05_
  - [x] 22.1 Create `frontend/src/pages/rider/Dashboard.jsx` with an availability toggle that calls PATCH /api/rider/profile/availability, an active assignment card showing pickup and delivery addresses with the appropriate action button (Accept, Confirm Pickup, or Confirm Delivered), and an earnings summary section
  - [x] 22.2 Create `frontend/src/pages/rider/Assignments.jsx` listing current and historical assignments; active assignments display contextual action buttons progressing through Accept, Confirm Pickup, and Confirm Delivered
  - [x] 22.3 Create `frontend/src/components/rider/AssignmentCard.jsx` as a card displaying the pickup address, delivery address, order items count, estimated earnings, and action buttons appropriate to the assignment's current status

- [x] 23. Admin UI
  _Requirements: ADM-01, ADM-02, ADM-03, ADM-04, ADM-05, ADM-06_
  - [x] 23.1 Create `frontend/src/pages/admin/Dashboard.jsx` with four stats cards (total users, total orders, today's revenue, active restaurants), a recent orders summary table, and quick-action links to the user, restaurant, coupon, and reports pages
  - [x] 23.2 Create `frontend/src/pages/admin/Users.jsx` with a table of all users supporting role-based filtering, name/email search, and an Activate/Deactivate toggle per row that calls PATCH /api/admin/users/:id/toggle-active
  - [x] 23.3 Create `frontend/src/pages/admin/Restaurants.jsx` with a table of all restaurants supporting filter by approval status, and Approve/Suspend action buttons per row
  - [x] 23.4 Create `frontend/src/pages/admin/Coupons.jsx` with a coupon table showing code, type, value, usage, and status, plus Create and Edit buttons that open a modal form, and a Deactivate action per row
  - [x] 23.5 Create `frontend/src/pages/admin/Orders.jsx` with a table of all platform orders supporting filter by status, date range, and restaurant name
  - [ ] 23.6 Create `frontend/src/pages/admin/Reports.jsx` with a revenue LineChart (Recharts) showing daily totals over a user-selected date range, a popular items BarChart, a restaurant performance table with order count/revenue/rating, and a rider performance table with deliveries/average time
  - [ ] 23.7 Create `frontend/src/pages/admin/Settings.jsx` with a form to edit platform-level settings (delivery fee, tax rate, minimum order, free delivery threshold) loaded from GET /api/admin/settings and saved via PUT /api/admin/settings

- [ ] 24. Deployment Scripts & Documentation
  _Requirements: AUTH-01, CUS-01, CUS-04, CUS-06, CUS-09, ORD-01, RES-01, RID-01, ADM-01_
  - [ ] 24.1 Create `scripts/start-backend.bat` that changes directory to `backend/` and runs `npm start`
  - [ ] 24.2 Create `scripts/start-frontend.bat` that changes directory to `frontend/` and runs `npm run dev`
  - [ ] 24.3 Create `scripts/start-all.bat` that opens two separate `cmd` windows, one executing `start-backend.bat` and one executing `start-frontend.bat`
  - [ ] 24.4 Create `scripts/stop-all.bat` that uses `taskkill` to terminate node processes occupying ports 3000 and 5000
  - [ ] 24.5 Create `scripts/setup-db.bat` that runs `npx prisma migrate dev` followed by `npx prisma db seed` from the project root
  - [ ] 24.6 Create `docs/local-deployment-guide.md` with step-by-step PowerShell instructions for installing Node.js v20 LTS and PostgreSQL 18, running `npm install` in both `backend/` and `frontend/`, configuring `backend/.env`, running migrations and seed, starting both servers, opening the browser to http://localhost:3000, and a troubleshooting section for port conflicts and database connection errors; include a demo credentials table listing all seeded accounts
  - [ ] 24.7 Create `docs/api-specification.md` as a full API reference document with endpoint tables (method, path, auth required, request body, response shape) for all route groups: auth, customers, restaurants (public), restaurant admin, cart, coupons, orders, restaurant orders, rider, and admin
  - [ ] 24.8 Add `"start": "node src/server.js"` and `"dev": "nodemon src/server.js"` to the `"scripts"` section of `backend/package.json`
  - [ ] 24.9 Create `e2e/smoke.spec.js` as a Playwright smoke test that navigates to http://localhost:3000 and asserts the page title contains the application name

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP delivery
- Each task references specific requirement IDs for full traceability back to requirements.md
- Backend tasks (1–15) should be completed before frontend tasks (16–23) to ensure the API layer is stable and testable
- Checkpoints within tasks (running migrations, running seed, running tests) provide early feedback before proceeding
- Property-based tests are not included because the design for this CRUD/workflow application calls for example-based unit tests and integration tests rather than universal property testing
- All monetary calculations must use the pricing utility (Task 4.4) to ensure consistent application of the 10% tax, $2.99 delivery fee, $30.00 free-delivery threshold, and $10.00 minimum order

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4"] },
    { "id": 1, "tasks": ["1.5", "1.6", "1.7", "1.8", "1.9"] },
    { "id": 2, "tasks": ["2.1"] },
    { "id": 3, "tasks": ["2.2"] },
    { "id": 4, "tasks": ["2.3"] },
    { "id": 5, "tasks": ["2.4"] },
    { "id": 6, "tasks": ["3.1"] },
    { "id": 7, "tasks": ["3.2"] },
    { "id": 8, "tasks": ["3.3", "3.4"] },
    { "id": 9, "tasks": ["4.1", "4.2", "4.3", "4.4"] },
    { "id": 10, "tasks": ["4.5", "4.6", "4.7"] },
    { "id": 11, "tasks": ["4.8", "4.9"] },
    { "id": 12, "tasks": ["4.10"] },
    { "id": 13, "tasks": ["5.1", "5.2"] },
    { "id": 14, "tasks": ["5.3"] },
    { "id": 15, "tasks": ["5.4", "5.5"] },
    { "id": 16, "tasks": ["5.6", "5.7"] },
    { "id": 17, "tasks": ["6.1"] },
    { "id": 18, "tasks": ["6.2", "6.3"] },
    { "id": 19, "tasks": ["6.4", "6.5"] },
    { "id": 20, "tasks": ["7.1"] },
    { "id": 21, "tasks": ["7.2", "7.3"] },
    { "id": 22, "tasks": ["8.1"] },
    { "id": 23, "tasks": ["8.2"] },
    { "id": 24, "tasks": ["8.3", "8.4"] },
    { "id": 25, "tasks": ["9.1"] },
    { "id": 26, "tasks": ["9.2", "9.3"] },
    { "id": 27, "tasks": ["10.1"] },
    { "id": 28, "tasks": ["10.2", "10.3"] },
    { "id": 29, "tasks": ["11.1"] },
    { "id": 30, "tasks": ["11.2", "11.3"] },
    { "id": 31, "tasks": ["11.4"] },
    { "id": 32, "tasks": ["12.1", "12.2"] },
    { "id": 33, "tasks": ["12.3"] },
    { "id": 34, "tasks": ["13.1"] },
    { "id": 35, "tasks": ["13.2", "13.3"] },
    { "id": 36, "tasks": ["13.4"] },
    { "id": 37, "tasks": ["14.1"] },
    { "id": 38, "tasks": ["14.2", "14.3"] },
    { "id": 39, "tasks": ["15.1"] },
    { "id": 40, "tasks": ["15.2", "15.3"] },
    { "id": 41, "tasks": ["16.1", "16.2", "16.3"] },
    { "id": 42, "tasks": ["16.4", "16.5", "16.6", "16.7", "16.8"] },
    { "id": 43, "tasks": ["16.9"] },
    { "id": 44, "tasks": ["16.10", "16.11"] },
    { "id": 45, "tasks": ["17.1", "17.2"] },
    { "id": 46, "tasks": ["17.3", "17.4"] },
    { "id": 47, "tasks": ["18.1"] },
    { "id": 48, "tasks": ["18.2", "18.3", "18.4"] },
    { "id": 49, "tasks": ["19.1"] },
    { "id": 50, "tasks": ["19.2", "19.3", "19.4"] },
    { "id": 51, "tasks": ["20.1"] },
    { "id": 52, "tasks": ["20.2", "20.3", "20.4"] },
    { "id": 53, "tasks": ["21.1", "21.2"] },
    { "id": 54, "tasks": ["21.3", "21.4", "21.5"] },
    { "id": 55, "tasks": ["22.1"] },
    { "id": 56, "tasks": ["22.2", "22.3"] },
    { "id": 57, "tasks": ["23.1"] },
    { "id": 58, "tasks": ["23.2", "23.3", "23.4"] },
    { "id": 59, "tasks": ["23.5", "23.6", "23.7"] },
    { "id": 60, "tasks": ["24.1", "24.2", "24.8"] },
    { "id": 61, "tasks": ["24.3", "24.4", "24.5"] },
    { "id": 62, "tasks": ["24.6", "24.7", "24.9"] }
  ]
}
```
