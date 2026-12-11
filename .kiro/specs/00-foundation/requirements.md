# Requirements Document

## Introduction

The Food Delivery Application is a web-based platform that connects customers with local restaurants and assigns riders for order delivery. The platform supports four roles — Customer, Restaurant Admin, Rider, and Super Admin — each with dedicated interfaces and workflows. Business rules are fixed: 10% flat-rate tax added at checkout, $2.99 fixed delivery fee (waived on orders $30.00+), $10.00 minimum order, percentage-off and fixed-amount coupons, automatic rider assignment, and order cancellation only before restaurant acceptance.

---

## Glossary

- **System**: The Food Delivery Application backend API and frontend web application
- **Customer**: An authenticated user who browses restaurants, places orders, and tracks deliveries
- **Restaurant_Admin**: An authenticated user who manages a restaurant's menu, accepts orders, and updates preparation status
- **Rider**: An authenticated user who accepts delivery assignments and updates delivery status
- **Super_Admin**: A platform administrator who manages users, restaurants, coupons, and monitors all orders
- **Cart**: A temporary collection of food items from a single restaurant belonging to a Customer
- **Order**: A confirmed purchase record created from a Cart, containing items, pricing, and status
- **Coupon**: A discount code of type PERCENTAGE or FIXED that reduces the order subtotal
- **JWT**: JSON Web Token used for stateless authentication; access token (15 min) + refresh token (7 days)
- **bcrypt**: Password hashing algorithm; salt rounds = 12
- **Subtotal**: Sum of (item price × quantity) for all items in an order before discounts and fees
- **TaxAmount**: Subtotal minus discount amount, multiplied by 0.10
- **DeliveryFee**: $2.99 for orders below $30.00; $0.00 for orders at or above $30.00
- **TotalAmount**: Subtotal − discount + TaxAmount + DeliveryFee
- **EARS**: Easy Approach to Requirements Syntax — the pattern used for all acceptance criteria
- **DeliveryAssignment**: The record linking an Order to a Rider for delivery execution

---

## Requirements

### Requirement 1: Customer Registration (AUTH-01)

**User Story:** As a new user, I want to register as a customer, so that I can place food orders on the platform.

**Priority:** Must | **Story Points:** 3 | **Depends on:** —

#### Acceptance Criteria

1. WHEN a user submits valid registration details (firstName, lastName, email, password, phone), THE System SHALL create a User record with the CUSTOMER role, hash the password using bcrypt with 12 salt rounds, create a linked CustomerProfile record, and return HTTP 201 with a JWT access token and the created user object (excluding passwordHash).
2. IF the submitted email is already registered, THEN THE System SHALL return HTTP 409 with error code `EMAIL_EXISTS` and message "Email already in use".
3. WHEN registration input fails Zod schema validation (missing field, invalid email format, password shorter than 8 characters), THE System SHALL return HTTP 400 with error code `VALIDATION_ERROR` and field-level error details.
4. WHEN registration succeeds, THE System SHALL ensure the returned user object contains id, firstName, lastName, email, phone, role, and createdAt — and does NOT contain passwordHash or any internal fields.

**Test Scenarios:** TC-AUTH-01-01, TC-AUTH-01-02, TC-AUTH-01-03, TC-AUTH-01-04

---

### Requirement 2: Login for All Roles (AUTH-02)

**User Story:** As a registered user of any role, I want to log in with my email and password, so that I can access my role-specific features.

**Priority:** Must | **Story Points:** 2 | **Depends on:** AUTH-01

#### Acceptance Criteria

1. WHEN a user submits a valid email and password combination, THE System SHALL verify the password with bcrypt, generate a JWT access token (expires 15 minutes) and a JWT refresh token (expires 7 days), and return HTTP 200 with both tokens and the user object (id, email, role, firstName, lastName).
2. IF the email does not exist or the password does not match, THEN THE System SHALL return HTTP 401 with error code `INVALID_CREDENTIALS` and message "Invalid email or password" — the same message for both cases to prevent user enumeration.
3. WHEN login input fails validation (missing email or password), THE System SHALL return HTTP 400 with error code `VALIDATION_ERROR`.
4. WHILE a user account has `isActive = false`, THE System SHALL return HTTP 403 with error code `ACCOUNT_DISABLED` and message "Your account has been deactivated".

**Test Scenarios:** TC-AUTH-02-01, TC-AUTH-02-02, TC-AUTH-02-03, TC-AUTH-02-04

---

### Requirement 3: Logout (AUTH-03)

**User Story:** As an authenticated user, I want to log out, so that my session is terminated and my tokens are invalidated.

**Priority:** Must | **Story Points:** 1 | **Depends on:** AUTH-02

#### Acceptance Criteria

1. WHEN an authenticated user sends a valid request to `POST /api/auth/logout` with a valid access token, THE System SHALL invalidate the session and return HTTP 200 with message "Logged out successfully".
2. WHEN a logout request is received without a valid Authorization header, THE System SHALL return HTTP 401 with error code `AUTHENTICATION_REQUIRED`.
3. WHEN a user logs out, THE System SHALL ensure subsequent requests using the same access token before its natural expiry are rejected with HTTP 401.

**Test Scenarios:** TC-AUTH-03-01, TC-AUTH-03-02, TC-AUTH-03-03

---

### Requirement 4: JWT Refresh and Session Management (AUTH-04)

**User Story:** As an authenticated user, I want my session to be automatically refreshed, so that I am not logged out while actively using the application.

**Priority:** Must | **Story Points:** 2 | **Depends on:** AUTH-02

#### Acceptance Criteria

1. WHEN a client sends a valid refresh token to `POST /api/auth/refresh`, THE System SHALL issue a new JWT access token with a fresh 15-minute expiry and return HTTP 200 with the new access token.
2. IF the refresh token is expired, invalid, or has been revoked, THEN THE System SHALL return HTTP 401 with error code `INVALID_REFRESH_TOKEN`.
3. THE System SHALL sign all access tokens with `JWT_SECRET` from the environment using HS256 algorithm and include `id`, `email`, and `role` in the payload.
4. THE System SHALL sign all refresh tokens with `JWT_REFRESH_SECRET` from the environment — a secret distinct from `JWT_SECRET`.

**Test Scenarios:** TC-AUTH-04-01, TC-AUTH-04-02, TC-AUTH-04-03

---

### Requirement 5: Role-Based Access Control (AUTH-05)

**User Story:** As a platform operator, I want each role to access only its authorized endpoints, so that data and operations are protected from unauthorized access.

**Priority:** Must | **Story Points:** 3 | **Depends on:** AUTH-02

#### Acceptance Criteria

1. WHEN a request arrives at a protected endpoint without an Authorization header or with an expired token, THE System SHALL return HTTP 401 with error code `AUTHENTICATION_REQUIRED`.
2. WHEN an authenticated user accesses an endpoint that requires a different role, THE System SHALL return HTTP 403 with error code `FORBIDDEN` and message "You do not have permission to perform this action".
3. THE System SHALL enforce that only CUSTOMER role can access cart and customer-profile endpoints, only RESTAURANT_ADMIN role can access restaurant management endpoints, only RIDER role can access rider assignment endpoints, and only SUPER_ADMIN role can access admin endpoints.
4. THE System SHALL allow SUPER_ADMIN role read access to all resource endpoints for monitoring purposes.

**Test Scenarios:** TC-AUTH-05-01, TC-AUTH-05-02, TC-AUTH-05-03

---

### Requirement 6: Password Change (AUTH-06)

**User Story:** As an authenticated user, I want to change my password, so that I can maintain account security.

**Priority:** Must | **Story Points:** 2 | **Depends on:** AUTH-02

#### Acceptance Criteria

1. WHEN an authenticated user submits their current password and a new password (minimum 8 characters) to `PUT /api/auth/password`, THE System SHALL verify the current password with bcrypt, hash the new password with bcrypt (12 rounds), update the User record, and return HTTP 200 with message "Password updated successfully".
2. IF the current password does not match the stored hash, THEN THE System SHALL return HTTP 400 with error code `INVALID_CURRENT_PASSWORD`.
3. WHEN the new password is shorter than 8 characters or matches the current password, THE System SHALL return HTTP 400 with error code `VALIDATION_ERROR` and appropriate message.

**Test Scenarios:** TC-AUTH-06-01, TC-AUTH-06-02, TC-AUTH-06-03

---

### Requirement 7: View Customer Profile (CUS-01)

**User Story:** As a customer, I want to view my profile information, so that I can confirm my account details are correct.

**Priority:** Must | **Story Points:** 1 | **Depends on:** AUTH-01

#### Acceptance Criteria

1. WHEN an authenticated Customer sends `GET /api/customers/profile`, THE System SHALL return HTTP 200 with the user's firstName, lastName, email, phone, role, createdAt, and default delivery address (if set).
2. WHEN the request does not include a valid JWT, THE System SHALL return HTTP 401 with error code `AUTHENTICATION_REQUIRED`.
3. THE System SHALL never include passwordHash in the profile response.

**Test Scenarios:** TC-CUS-01-01, TC-CUS-01-02

---

### Requirement 8: Edit Customer Profile (CUS-02)

**User Story:** As a customer, I want to update my profile details, so that my contact information stays current.

**Priority:** Must | **Story Points:** 2 | **Depends on:** CUS-01

#### Acceptance Criteria

1. WHEN an authenticated Customer submits a valid `PUT /api/customers/profile` request with updated firstName, lastName, and/or phone, THE System SHALL update the User record and return HTTP 200 with the updated profile object.
2. WHEN the submitted phone number fails format validation (non-numeric, too short, or too long), THE System SHALL return HTTP 400 with error code `VALIDATION_ERROR`.
3. THE System SHALL not allow customers to change their email or role via this endpoint; any submitted email or role field SHALL be ignored.

**Test Scenarios:** TC-CUS-02-01, TC-CUS-02-02, TC-CUS-02-03

---

### Requirement 9: Manage Delivery Addresses (CUS-03)

**User Story:** As a customer, I want to save and manage my delivery addresses, so that I can select them quickly during checkout.

**Priority:** Must | **Story Points:** 3 | **Depends on:** AUTH-01

#### Acceptance Criteria

1. WHEN an authenticated Customer sends `POST /api/customers/addresses` with a valid address (label, street, city, state, zipCode), THE System SHALL create a DeliveryAddress record linked to the customer and return HTTP 201 with the created address.
2. WHEN an authenticated Customer sends `GET /api/customers/addresses`, THE System SHALL return HTTP 200 with all delivery addresses belonging to that customer.
3. WHEN an authenticated Customer sends `PUT /api/customers/addresses/:addressId`, THE System SHALL update the specified address and return HTTP 200, only if the address belongs to the authenticated customer; otherwise return HTTP 403.
4. WHEN an authenticated Customer sends `DELETE /api/customers/addresses/:addressId`, THE System SHALL delete the specified address and return HTTP 200, only if the address belongs to the authenticated customer; otherwise return HTTP 403.

**Test Scenarios:** TC-CUS-03-01, TC-CUS-03-02, TC-CUS-03-03, TC-CUS-03-04

---

### Requirement 10: Browse Restaurants (CUS-04)

**User Story:** As a customer, I want to browse, search, and filter restaurants, so that I can find places to order from.

**Priority:** Must | **Story Points:** 3 | **Depends on:** —

#### Acceptance Criteria

1. WHEN any user (authenticated or not) sends `GET /api/restaurants`, THE System SHALL return HTTP 200 with a paginated list of active, approved restaurants including name, cuisineType, imageUrl, address, openingTime, closingTime, and minOrderAmount.
2. WHEN the request includes a `search` query parameter, THE System SHALL return only restaurants whose name or cuisineType contains the search term (case-insensitive).
3. WHEN the request includes a `cuisineType` query parameter, THE System SHALL return only restaurants matching that cuisine type exactly.
4. IF no restaurants match the search or filter criteria, THEN THE System SHALL return HTTP 200 with an empty data array and a pagination object showing total = 0.

**Test Scenarios:** TC-CUS-04-01, TC-CUS-04-02, TC-CUS-04-03, TC-CUS-04-04

---

### Requirement 11: View Restaurant Menu (CUS-05)

**User Story:** As a customer, I want to view a restaurant's menu grouped by category, so that I can browse available food items.

**Priority:** Must | **Story Points:** 2 | **Depends on:** CUS-04

#### Acceptance Criteria

1. WHEN any user sends `GET /api/restaurants/:id/menu`, THE System SHALL return HTTP 200 with the restaurant's active food categories, each containing an array of available food items (name, description, price, imageUrl, isAvailable).
2. WHEN the requested restaurant id does not exist or the restaurant is not approved/active, THE System SHALL return HTTP 404 with error code `NOT_FOUND`.
3. THE System SHALL exclude food items with `isAvailable = false` from the menu response returned to customers.

**Test Scenarios:** TC-CUS-05-01, TC-CUS-05-02, TC-CUS-05-03

---

### Requirement 12: Add Item to Cart (CUS-06)

**User Story:** As a customer, I want to add food items to my cart, so that I can prepare my order.

**Priority:** Must | **Story Points:** 3 | **Depends on:** CUS-05, AUTH-01

#### Acceptance Criteria

1. WHEN an authenticated Customer sends `POST /api/cart` with a valid foodItemId and quantity (>= 1), THE System SHALL add the item to the customer's cart and return HTTP 200 with the updated cart including all items, restaurant info, subtotal, and item count.
2. IF the customer's cart already contains items from a different restaurant, THEN THE System SHALL return HTTP 422 with error code `CART_RESTAURANT_MISMATCH` and message "Your cart contains items from a different restaurant. Clear your cart first".
3. WHEN a customer adds the same foodItemId that already exists in their cart, THE System SHALL increase the quantity of the existing CartItem rather than creating a duplicate entry.
4. WHEN the requested foodItemId does not exist or `isAvailable = false`, THE System SHALL return HTTP 422 with error code `ITEM_UNAVAILABLE`.

**Test Scenarios:** TC-CUS-06-01, TC-CUS-06-02, TC-CUS-06-03, TC-CUS-06-04

---

### Requirement 13: Update Cart (CUS-07)

**User Story:** As a customer, I want to update item quantities and remove items from my cart, so that I can adjust my order before checkout.

**Priority:** Must | **Story Points:** 2 | **Depends on:** CUS-06

#### Acceptance Criteria

1. WHEN an authenticated Customer sends `PUT /api/cart/items/:itemId` with a new quantity (>= 1), THE System SHALL update the CartItem quantity and return HTTP 200 with the updated cart.
2. WHEN an authenticated Customer sends `DELETE /api/cart/items/:itemId`, THE System SHALL remove that CartItem from the cart and return HTTP 200 with the updated cart.
3. WHEN a customer removes the last item from the cart, THE System SHALL return an empty cart with restaurantId set to null.
4. WHEN the specified cart item does not belong to the authenticated customer's cart, THE System SHALL return HTTP 403 with error code `FORBIDDEN`.

**Test Scenarios:** TC-CUS-07-01, TC-CUS-07-02, TC-CUS-07-03, TC-CUS-07-04

---

### Requirement 14: Apply Coupon (CUS-08)

**User Story:** As a customer, I want to apply a coupon code to my cart, so that I can receive a discount on my order.

**Priority:** Must | **Story Points:** 3 | **Depends on:** CUS-06

#### Acceptance Criteria

1. WHEN an authenticated Customer sends `POST /api/coupons/validate` with a coupon code and the current cart subtotal, THE System SHALL return HTTP 200 with the coupon details (type, value) and the calculated discount amount if the coupon is valid.
2. IF the coupon code does not exist or `isActive = false`, THEN THE System SHALL return HTTP 422 with error code `COUPON_INVALID`.
3. IF the coupon `expiresAt` is in the past, THEN THE System SHALL return HTTP 422 with error code `COUPON_EXPIRED`.
4. IF the cart subtotal is below the coupon's `minOrderAmount`, THEN THE System SHALL return HTTP 422 with error code `COUPON_MIN_NOT_MET` and include the minimum required amount in the error details.

**Test Scenarios:** TC-CUS-08-01, TC-CUS-08-02, TC-CUS-08-03, TC-CUS-08-04

---

### Requirement 15: Checkout (CUS-09)

**User Story:** As a customer, I want to place an order by selecting a delivery address, payment method, and reviewing my totals, so that I can confirm and submit my purchase.

**Priority:** Must | **Story Points:** 5 | **Depends on:** CUS-06, CUS-07, CUS-08, CUS-03

#### Acceptance Criteria

1. WHEN an authenticated Customer sends `POST /api/orders` with a valid deliveryAddressId, paymentMethod (CASH or CARD), and optional couponCode, THE System SHALL validate the cart, calculate totals (subtotal, discount, taxAmount at 10%, deliveryFee based on threshold, totalAmount), create an Order with status PENDING, create OrderItem snapshots for each cart item, clear the customer's cart, and return HTTP 201 with the full order object.
2. IF the cart is empty or contains items from a restaurant that is no longer active, THEN THE System SHALL return HTTP 422 with error code `CART_INVALID`.
3. IF the cart subtotal (after discount) is below $10.00, THEN THE System SHALL return HTTP 422 with error code `ORDER_BELOW_MINIMUM` and message "Minimum order amount is $10.00".
4. WHEN the order is created, THE System SHALL calculate and store: subtotal, discountAmount (from coupon or 0), taxAmount = (subtotal - discountAmount) × 0.10, deliveryFee = subtotal >= $30.00 ? $0.00 : $2.99, totalAmount = subtotal - discountAmount + taxAmount + deliveryFee.

**Test Scenarios:** TC-CUS-09-01, TC-CUS-09-02, TC-CUS-09-03, TC-CUS-09-04

---

### Requirement 16: View Order History and Status (CUS-10)

**User Story:** As a customer, I want to view my past and current orders with their status, so that I can track my deliveries and review my history.

**Priority:** Must | **Story Points:** 2 | **Depends on:** CUS-09

#### Acceptance Criteria

1. WHEN an authenticated Customer sends `GET /api/orders`, THE System SHALL return HTTP 200 with a paginated list of the customer's orders sorted by createdAt descending, each including orderId, status, restaurantName, totalAmount, createdAt, and item count.
2. WHEN an authenticated Customer sends `GET /api/orders/:id`, THE System SHALL return HTTP 200 with full order details: all OrderItems with name/price/quantity snapshots, deliveryAddress, payment method and status, all status timestamps, and rider info (if assigned).
3. WHEN the specified order id does not belong to the authenticated customer, THE System SHALL return HTTP 403 with error code `FORBIDDEN`.
4. THE System SHALL return orders in all statuses (PENDING through DELIVERED and CANCELLED) for the authenticated customer.

**Test Scenarios:** TC-CUS-10-01, TC-CUS-10-02, TC-CUS-10-03

---

### Requirement 17: Place Order with Stock Deduction (ORD-01)

**User Story:** As a customer, I want the system to deduct stock when I place an order for tracked items, so that I am not sold items that are out of stock.

**Priority:** Must | **Story Points:** 3 | **Depends on:** CUS-09

#### Acceptance Criteria

1. WHEN an order is placed and a FoodItem has a `stockQuantity` field that is tracked (not null), THE System SHALL decrement the item's stockQuantity by the ordered quantity within the same transaction as order creation.
2. IF a FoodItem's stockQuantity would go below 0 as a result of the order, THEN THE System SHALL return HTTP 422 with error code `INSUFFICIENT_STOCK` and the item name in the error message.
3. WHEN a FoodItem's stockQuantity reaches 0, THE System SHALL automatically set that item's `isAvailable = false`.
4. THE System SHALL create all OrderItems and perform all stock deductions atomically — if any deduction fails, the entire order creation SHALL be rolled back.

**Test Scenarios:** TC-ORD-01-01, TC-ORD-01-02, TC-ORD-01-03

---

### Requirement 18: Real-Time Order Status Updates (ORD-02)

**User Story:** As a customer, I want to receive real-time updates when my order status changes, so that I know the progress of my delivery without manually refreshing.

**Priority:** Must | **Story Points:** 5 | **Depends on:** CUS-09

#### Acceptance Criteria

1. WHEN an order status changes (any transition in the order state machine), THE System SHALL emit a status update event that the frontend can receive within 3 seconds.
2. WHEN a customer is viewing their active order detail page, THE System SHALL display the current status and update it without requiring a manual page refresh.
3. THE System SHALL support at minimum a polling mechanism (every 5 seconds) on the order detail endpoint as the baseline; WebSocket upgrades are optional.
4. WHEN the order reaches status DELIVERED or CANCELLED, THE System SHALL cease sending status update events for that order.

**Test Scenarios:** TC-ORD-02-01, TC-ORD-02-02

---

### Requirement 19: Cancel Order (ORD-03)

**User Story:** As a customer, I want to cancel my order before the restaurant accepts it, so that I am not charged for an order I no longer want.

**Priority:** Must | **Story Points:** 2 | **Depends on:** CUS-09

#### Acceptance Criteria

1. WHEN an authenticated Customer sends `POST /api/orders/:id/cancel` and the order status is PENDING, THE System SHALL update the order status to CANCELLED, record the cancellation timestamp, and return HTTP 200.
2. IF the order status is ACCEPTED, PREPARING, READY_FOR_PICKUP, PICKED_UP, or DELIVERED, THEN THE System SHALL return HTTP 422 with error code `CANNOT_CANCEL` and message "Order cannot be cancelled after the restaurant has accepted it".
3. WHEN an order is cancelled and the payment method was CARD with paymentStatus PAID, THE System SHALL set paymentStatus to REFUNDED.
4. WHEN the specified order does not belong to the authenticated customer, THE System SHALL return HTTP 403 with error code `FORBIDDEN`.

**Test Scenarios:** TC-ORD-03-01, TC-ORD-03-02, TC-ORD-03-03

---

### Requirement 20: Rate and Review (ORD-04)

**User Story:** As a customer, I want to rate and review a restaurant after my order is delivered, so that other customers can make informed decisions.

**Priority:** Should | **Story Points:** 2 | **Depends on:** CUS-09, ORD-01

#### Acceptance Criteria

1. WHEN an authenticated Customer sends `POST /api/orders/:id/review` with a rating (integer 1–5) and optional comment, and the order status is DELIVERED, THE System SHALL create a Review record linking customer, restaurant, and order, and return HTTP 201.
2. IF the order status is not DELIVERED, THEN THE System SHALL return HTTP 422 with error code `REVIEW_NOT_ALLOWED` and message "You can only review a delivered order".
3. IF a review for this order already exists from this customer, THEN THE System SHALL return HTTP 409 with error code `REVIEW_EXISTS`.
4. WHEN the rating is outside the range 1–5, THE System SHALL return HTTP 400 with error code `VALIDATION_ERROR`.

**Test Scenarios:** TC-ORD-04-01, TC-ORD-04-02, TC-ORD-04-03, TC-ORD-04-04

---

### Requirement 21: Payment Processing (ORD-05)

**User Story:** As a customer, I want to pay for my order using cash or simulated card payment, so that the transaction is recorded and confirmed.

**Priority:** Must | **Story Points:** 3 | **Depends on:** CUS-09

#### Acceptance Criteria

1. WHEN an order is placed with paymentMethod CASH, THE System SHALL create a Payment record with status PENDING and return it in the order response; paymentStatus on the Order SHALL be set to PENDING.
2. WHEN an order is placed with paymentMethod CARD, THE System SHALL trigger the simulated card payment process (1-second delay, always succeeds), create a Payment record with status PAID and a generated transactionRef, and set the Order's paymentStatus to PAID.
3. WHEN a simulated card payment completes, THE System SHALL return the full order with paymentStatus PAID in the response.
4. THE System SHALL store payment records in the Payment table with orderId, amount, method, status, transactionRef, and createdAt — card numbers SHALL NOT be stored.

**Test Scenarios:** TC-ORD-05-01, TC-ORD-05-02, TC-ORD-05-03

---

### Requirement 22: Restaurant Admin Registration and Profile (RES-01)

**User Story:** As a restaurant owner, I want to register and create a profile for my restaurant, so that customers can discover my restaurant on the platform.

**Priority:** Must | **Story Points:** 3 | **Depends on:** AUTH-01

#### Acceptance Criteria

1. WHEN a user registers with role RESTAURANT_ADMIN, THE System SHALL create a User with RESTAURANT_ADMIN role, hash the password, create a RestaurantAdminProfile, and return HTTP 201 with the user and profile data.
2. WHEN a Restaurant_Admin sends `GET /api/restaurants/:id` for their own restaurant, THE System SHALL return HTTP 200 with all restaurant details including isApproved status.
3. WHEN a new Restaurant_Admin account is created, THE System SHALL set the associated Restaurant's `isApproved = false` by default, requiring Super_Admin approval before the restaurant appears in public listings.

**Test Scenarios:** TC-RES-01-01, TC-RES-01-02, TC-RES-01-03

---

### Requirement 23: Manage Restaurant Information (RES-02)

**User Story:** As a Restaurant Admin, I want to update my restaurant's profile information, so that customers see accurate details.

**Priority:** Must | **Story Points:** 2 | **Depends on:** RES-01

#### Acceptance Criteria

1. WHEN an authenticated Restaurant_Admin sends `PUT /api/restaurants/:id` with updated fields (name, description, cuisineType, imageUrl, phone, email, address, openingTime, closingTime), THE System SHALL update the Restaurant record and return HTTP 200 with the updated restaurant object.
2. WHEN the Restaurant_Admin attempts to update a restaurant that is not linked to their account via RestaurantAdminProfile, THE System SHALL return HTTP 403 with error code `FORBIDDEN`.
3. WHEN the submitted openingTime or closingTime is in an invalid format, THE System SHALL return HTTP 400 with error code `VALIDATION_ERROR`.

**Test Scenarios:** TC-RES-02-01, TC-RES-02-02, TC-RES-02-03

---

### Requirement 24: Manage Food Categories (RES-03)

**User Story:** As a Restaurant Admin, I want to create and manage food categories, so that my menu is organized for customers.

**Priority:** Must | **Story Points:** 2 | **Depends on:** RES-01

#### Acceptance Criteria

1. WHEN an authenticated Restaurant_Admin sends `POST /api/restaurants/:id/categories` with a valid name, THE System SHALL create a FoodCategory record linked to the restaurant and return HTTP 201 with the new category.
2. WHEN an authenticated Restaurant_Admin sends `GET /api/restaurants/:id/categories`, THE System SHALL return HTTP 200 with all categories for that restaurant sorted by sortOrder.
3. WHEN an authenticated Restaurant_Admin sends `PUT /api/restaurants/:id/categories/:catId` with updated fields, THE System SHALL update the FoodCategory record and return HTTP 200.
4. WHEN an authenticated Restaurant_Admin sends `DELETE /api/restaurants/:id/categories/:catId`, THE System SHALL deactivate (soft delete) the category and return HTTP 200.

**Test Scenarios:** TC-RES-03-01, TC-RES-03-02, TC-RES-03-03, TC-RES-03-04

---

### Requirement 25: Manage Food Items (RES-04)

**User Story:** As a Restaurant Admin, I want to create, update, and manage food items in my menu, so that my offerings are always current and accurate.

**Priority:** Must | **Story Points:** 4 | **Depends on:** RES-03

#### Acceptance Criteria

1. WHEN an authenticated Restaurant_Admin sends `POST /api/restaurants/:id/items` with name, description, price (>= 0.01), categoryId, and optional imageUrl, THE System SHALL create a FoodItem record and return HTTP 201 with the new item.
2. WHEN an authenticated Restaurant_Admin sends `PUT /api/restaurants/:id/items/:itemId` with updated fields, THE System SHALL update the FoodItem record and return HTTP 200 with the updated item.
3. WHEN an authenticated Restaurant_Admin sends `DELETE /api/restaurants/:id/items/:itemId`, THE System SHALL soft-delete the item (set isAvailable = false) and return HTTP 200.
4. WHEN an authenticated Restaurant_Admin sends `PATCH /api/restaurants/:id/items/:itemId/availability` with `{ isAvailable: boolean }`, THE System SHALL update the item's availability flag and return HTTP 200 with the updated item.

**Test Scenarios:** TC-RES-04-01, TC-RES-04-02, TC-RES-04-03, TC-RES-04-04

---

### Requirement 26: View Incoming Orders Dashboard (RES-05)

**User Story:** As a Restaurant Admin, I want to see incoming orders in real time, so that I can respond to them promptly.

**Priority:** Must | **Story Points:** 3 | **Depends on:** RES-01

#### Acceptance Criteria

1. WHEN an authenticated Restaurant_Admin sends `GET /api/restaurant/orders`, THE System SHALL return HTTP 200 with a paginated list of orders for their restaurant, filterable by status (PENDING, ACCEPTED, PREPARING, READY_FOR_PICKUP, DELIVERED, CANCELLED).
2. WHEN no status filter is provided, THE System SHALL return all orders sorted by createdAt descending.
3. WHEN queried with `?status=PENDING`, THE System SHALL return only PENDING orders, sorted by createdAt ascending (oldest first, to process in order).
4. WHEN the Restaurant_Admin requests an order that does not belong to their restaurant, THE System SHALL return HTTP 403 with error code `FORBIDDEN`.

**Test Scenarios:** TC-RES-05-01, TC-RES-05-02, TC-RES-05-03

---

### Requirement 27: Accept or Reject Orders (RES-06)

**User Story:** As a Restaurant Admin, I want to accept or reject incoming orders, so that I can manage my kitchen capacity.

**Priority:** Must | **Story Points:** 2 | **Depends on:** RES-05

#### Acceptance Criteria

1. WHEN an authenticated Restaurant_Admin sends `POST /api/restaurant/orders/:id/accept` and the order status is PENDING, THE System SHALL update the order status to ACCEPTED and return HTTP 200 with the updated order.
2. WHEN an authenticated Restaurant_Admin sends `POST /api/restaurant/orders/:id/reject` and the order status is PENDING, THE System SHALL update the order status to REJECTED and return HTTP 200 with the updated order.
3. IF the order status is not PENDING when accept or reject is called, THEN THE System SHALL return HTTP 422 with error code `INVALID_STATUS_TRANSITION` and the current order status.
4. WHEN an order is accepted or rejected, THE System SHALL record the transition timestamp.

**Test Scenarios:** TC-RES-06-01, TC-RES-06-02, TC-RES-06-03

---

### Requirement 28: Update Preparation Status (RES-07)

**User Story:** As a Restaurant Admin, I want to update my order's preparation status, so that customers and riders know when the order is ready.

**Priority:** Must | **Story Points:** 2 | **Depends on:** RES-06

#### Acceptance Criteria

1. WHEN an authenticated Restaurant_Admin sends `POST /api/restaurant/orders/:id/status` with `{ status: "PREPARING" }` and the current order status is ACCEPTED, THE System SHALL update the order status to PREPARING and return HTTP 200.
2. WHEN an authenticated Restaurant_Admin sends `POST /api/restaurant/orders/:id/status` with `{ status: "READY_FOR_PICKUP" }` and the current order status is PREPARING, THE System SHALL update the order status to READY_FOR_PICKUP and trigger the automatic rider assignment process, then return HTTP 200.
3. IF the requested status transition is invalid (e.g., PENDING to READY_FOR_PICKUP, skipping ACCEPTED and PREPARING), THEN THE System SHALL return HTTP 422 with error code `INVALID_STATUS_TRANSITION`.
4. THE System SHALL enforce the status machine: ACCEPTED to PREPARING to READY_FOR_PICKUP only; no backwards transitions allowed.

**Test Scenarios:** TC-RES-07-01, TC-RES-07-02, TC-RES-07-03

---

### Requirement 29: Restaurant Order History (RES-08)

**User Story:** As a Restaurant Admin, I want to view the complete order history for my restaurant, so that I can analyze business performance.

**Priority:** Should | **Story Points:** 2 | **Depends on:** RES-05

#### Acceptance Criteria

1. WHEN an authenticated Restaurant_Admin sends `GET /api/restaurant/orders?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD`, THE System SHALL return HTTP 200 with all orders for their restaurant within the date range.
2. WHEN no date range is specified, THE System SHALL return orders from the last 30 days by default, paginated with 20 orders per page.
3. THE System SHALL include in each order response: orderId, status, totalAmount, itemCount, customerName (first name only), paymentMethod, and createdAt.

**Test Scenarios:** TC-RES-08-01, TC-RES-08-02

---

### Requirement 30: Rider Registration and Profile (RID-01)

**User Story:** As a rider, I want to register and set up my profile with vehicle information, so that I can receive delivery assignments.

**Priority:** Must | **Story Points:** 2 | **Depends on:** AUTH-01

#### Acceptance Criteria

1. WHEN a user registers with role RIDER, THE System SHALL create a User with RIDER role, hash the password, create a RiderProfile with vehicleType and licenseNumber, and return HTTP 201.
2. WHEN an authenticated Rider sends `GET /api/rider/profile`, THE System SHALL return HTTP 200 with the rider's name, email, phone, vehicleType, licenseNumber, isAvailable status, and rating.
3. WHEN an authenticated Rider sends `PATCH /api/rider/profile/availability` with `{ isAvailable: boolean }`, THE System SHALL update the RiderProfile's isAvailable field and return HTTP 200.

**Test Scenarios:** TC-RID-01-01, TC-RID-01-02, TC-RID-01-03

---

### Requirement 31: View Assigned Deliveries (RID-02)

**User Story:** As a rider, I want to see the deliveries assigned to me, so that I know which orders I need to pick up and deliver.

**Priority:** Must | **Story Points:** 2 | **Depends on:** RID-01

#### Acceptance Criteria

1. WHEN an authenticated Rider sends `GET /api/rider/assignments`, THE System SHALL return HTTP 200 with the rider's pending and in-progress DeliveryAssignments, each including orderId, restaurantName, restaurantAddress, deliveryAddress, totalAmount, assignedAt, and current status.
2. WHEN the query includes `?status=active`, THE System SHALL return only assignments with status ASSIGNED or PICKED_UP.
3. WHEN the query includes `?status=completed`, THE System SHALL return only assignments with status DELIVERED.

**Test Scenarios:** TC-RID-02-01, TC-RID-02-02, TC-RID-02-03

---

### Requirement 32: Accept or Reject Delivery Assignment (RID-03)

**User Story:** As a rider, I want to accept or reject a delivery assignment, so that I can manage which deliveries I take.

**Priority:** Should | **Story Points:** 2 | **Depends on:** RID-02

#### Acceptance Criteria

1. WHEN an authenticated Rider sends `POST /api/rider/assignments/:id/accept`, THE System SHALL update the DeliveryAssignment's acceptedAt timestamp, set assignment status to ACCEPTED, and return HTTP 200.
2. WHEN an authenticated Rider sends `POST /api/rider/assignments/:id/reject`, THE System SHALL remove the assignment from this rider, attempt to assign the next available rider, and return HTTP 200.
3. IF no other available rider exists when a rider rejects an assignment, THEN THE System SHALL leave the order in READY_FOR_PICKUP status and retry assignment in the background.
4. WHEN the assignment does not belong to the authenticated rider, THE System SHALL return HTTP 403 with error code `FORBIDDEN`.

**Test Scenarios:** TC-RID-03-01, TC-RID-03-02, TC-RID-03-03

---

### Requirement 33: Update Delivery Status (RID-04)

**User Story:** As a rider, I want to update the status of a delivery as I pick it up and deliver it, so that the customer and restaurant are kept informed.

**Priority:** Must | **Story Points:** 2 | **Depends on:** RID-03

#### Acceptance Criteria

1. WHEN an authenticated Rider sends `POST /api/rider/assignments/:id/pickup`, THE System SHALL set pickedUpAt timestamp on the DeliveryAssignment, update Order status to PICKED_UP, and return HTTP 200.
2. WHEN an authenticated Rider sends `POST /api/rider/assignments/:id/delivered`, THE System SHALL set deliveredAt timestamp on the DeliveryAssignment, update Order status to DELIVERED, set paymentStatus to PAID for COD orders, and return HTTP 200.
3. IF the rider attempts to mark an assignment as delivered before marking it as picked up, THEN THE System SHALL return HTTP 422 with error code `INVALID_STATUS_TRANSITION`.
4. WHEN order status reaches DELIVERED, THE System SHALL set the Rider's `isAvailable = true` automatically.

**Test Scenarios:** TC-RID-04-01, TC-RID-04-02, TC-RID-04-03

---

### Requirement 34: View Delivery History (RID-05)

**User Story:** As a rider, I want to view my completed delivery history, so that I can track my earnings and performance.

**Priority:** Should | **Story Points:** 1 | **Depends on:** RID-04

#### Acceptance Criteria

1. WHEN an authenticated Rider sends `GET /api/rider/history`, THE System SHALL return HTTP 200 with a paginated list of completed DeliveryAssignments (status = DELIVERED), including orderId, restaurantName, deliveryAddress, totalAmount, deliveredAt, and delivery duration.
2. WHEN the query includes `?fromDate` and `?toDate` parameters, THE System SHALL filter the history to that date range.
3. THE System SHALL calculate delivery duration as `deliveredAt - acceptedAt` in minutes and include it in each history record.

**Test Scenarios:** TC-RID-05-01, TC-RID-05-02

---

### Requirement 35: Manage Users (ADM-01)

**User Story:** As a Super Admin, I want to view and manage all user accounts, so that I can maintain platform quality and handle policy violations.

**Priority:** Must | **Story Points:** 3 | **Depends on:** AUTH-05

#### Acceptance Criteria

1. WHEN an authenticated Super_Admin sends `GET /api/admin/users`, THE System SHALL return HTTP 200 with a paginated list of all users including id, firstName, lastName, email, role, isActive, and createdAt.
2. WHEN the query includes `?role=CUSTOMER` or `?role=RIDER`, THE System SHALL filter users by that role.
3. WHEN an authenticated Super_Admin sends `PATCH /api/admin/users/:id` with `{ isActive: false }`, THE System SHALL deactivate the user account and return HTTP 200; that user's subsequent login attempts SHALL return HTTP 403 with `ACCOUNT_DISABLED`.
4. WHEN an authenticated Super_Admin sends `PATCH /api/admin/users/:id` with `{ isActive: true }`, THE System SHALL reactivate the account and return HTTP 200.

**Test Scenarios:** TC-ADM-01-01, TC-ADM-01-02, TC-ADM-01-03

---

### Requirement 36: Manage Restaurants (ADM-02)

**User Story:** As a Super Admin, I want to approve and suspend restaurants, so that I can control which restaurants are visible to customers.

**Priority:** Must | **Story Points:** 2 | **Depends on:** AUTH-05

#### Acceptance Criteria

1. WHEN an authenticated Super_Admin sends `PATCH /api/admin/restaurants/:id/approve`, THE System SHALL set the Restaurant's `isApproved = true` and return HTTP 200; the restaurant SHALL then appear in public listings.
2. WHEN an authenticated Super_Admin sends `PATCH /api/admin/restaurants/:id/suspend`, THE System SHALL set the Restaurant's `isActive = false` and return HTTP 200; the restaurant SHALL no longer appear in public listings.
3. WHEN an authenticated Super_Admin sends `GET /api/admin/restaurants`, THE System SHALL return all restaurants (approved and unapproved) with their current status.
4. WHEN a restaurant is suspended, THE System SHALL not affect existing in-progress orders for that restaurant.

**Test Scenarios:** TC-ADM-02-01, TC-ADM-02-02, TC-ADM-02-03

---

### Requirement 37: Platform Settings (ADM-03)

**User Story:** As a Super Admin, I want to configure platform-wide settings, so that business rules can be adjusted without code changes.

**Priority:** Should | **Story Points:** 2 | **Depends on:** AUTH-05

#### Acceptance Criteria

1. WHEN an authenticated Super_Admin sends `GET /api/admin/settings`, THE System SHALL return HTTP 200 with all PlatformSetting records as key-value pairs.
2. WHEN an authenticated Super_Admin sends `PUT /api/admin/settings/:key` with a new value, THE System SHALL update the PlatformSetting record and return HTTP 200.
3. THE System SHALL validate that numeric settings (deliveryFee, taxRate, minOrderAmount, freeDeliveryThreshold) are non-negative numbers before saving.
4. WHEN a platform setting is updated, THE System SHALL apply the new value to all subsequent orders (not retroactively to existing orders).

**Test Scenarios:** TC-ADM-03-01, TC-ADM-03-02, TC-ADM-03-03

---

### Requirement 38: Coupon Management (ADM-04)

**User Story:** As a Super Admin, I want to create and manage discount coupons, so that I can run promotional campaigns.

**Priority:** Must | **Story Points:** 3 | **Depends on:** AUTH-05

#### Acceptance Criteria

1. WHEN an authenticated Super_Admin sends `POST /api/admin/coupons` with code, type (PERCENTAGE or FIXED), value, minOrderAmount, maxUses, and expiresAt, THE System SHALL create a Coupon record with `isActive = true` and return HTTP 201.
2. WHEN an authenticated Super_Admin sends `PUT /api/admin/coupons/:id` with updated fields, THE System SHALL update the Coupon record and return HTTP 200.
3. WHEN an authenticated Super_Admin sends `PATCH /api/admin/coupons/:id/deactivate`, THE System SHALL set `isActive = false` and return HTTP 200; the coupon SHALL no longer be accepted by customers.
4. WHEN creating a PERCENTAGE coupon, THE System SHALL validate that value is between 1 and 100; for FIXED type, value must be greater than 0.

**Test Scenarios:** TC-ADM-04-01, TC-ADM-04-02, TC-ADM-04-03

---

### Requirement 39: Order Monitoring (ADM-05)

**User Story:** As a Super Admin, I want to monitor all orders across the platform, so that I can resolve issues and track overall order flow.

**Priority:** Must | **Story Points:** 2 | **Depends on:** AUTH-05

#### Acceptance Criteria

1. WHEN an authenticated Super_Admin sends `GET /api/admin/orders`, THE System SHALL return HTTP 200 with a paginated list of all orders across all restaurants, filterable by status, restaurantId, and date range.
2. WHEN the query includes `?status=PENDING&restaurantId=5`, THE System SHALL return orders matching both filters.
3. WHEN an authenticated Super_Admin sends `GET /api/admin/orders/:id`, THE System SHALL return the full order detail including customer info, restaurant info, rider info, all items, and payment details.
4. THE System SHALL allow Super_Admin to view orders in all statuses without restriction.

**Test Scenarios:** TC-ADM-05-01, TC-ADM-05-02, TC-ADM-05-03

---

### Requirement 40: Reports (ADM-06)

**User Story:** As a Super Admin, I want to view sales and performance reports, so that I can make data-driven business decisions.

**Priority:** Should | **Story Points:** 4 | **Depends on:** AUTH-05

#### Acceptance Criteria

1. WHEN an authenticated Super_Admin sends `GET /api/admin/reports/sales?fromDate=X&toDate=Y`, THE System SHALL return total orders count, total revenue (sum of totalAmount), total discounts given, and a daily breakdown for the specified date range.
2. WHEN an authenticated Super_Admin sends `GET /api/admin/reports/restaurants`, THE System SHALL return a list of restaurants sorted by total revenue descending, each with order count, total revenue, and average order value.
3. WHEN an authenticated Super_Admin sends `GET /api/admin/reports/popular-items`, THE System SHALL return the top 20 most ordered food items by quantity ordered, with item name, restaurant name, total quantity ordered, and total revenue generated.
4. WHEN an authenticated Super_Admin sends `GET /api/admin/reports/rider-performance`, THE System SHALL return a list of riders with their completed delivery count, average delivery time (minutes), and total deliveries in the specified date range.

**Test Scenarios:** TC-ADM-06-01, TC-ADM-06-02, TC-ADM-06-03, TC-ADM-06-04
