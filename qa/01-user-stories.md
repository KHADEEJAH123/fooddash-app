# FoodDash — User Stories

**Project:** FoodDash Food Delivery Application  
**Version:** 1.0  
**Total Stories:** 30  

---

## AUTH Domain

### US-001: Customer Registration
**Role:** Guest  
**Action:** Register with first/last name, email, password, and phone  
**Business Value:** Enables new customers to create accounts and place orders  
**Priority:** Critical | **Story Points:** 3

**Acceptance Criteria:**
1. Given a unique email and a password meeting complexity rules (min 8 chars, uppercase, digit, special char), the system creates a CUSTOMER account and returns JWT access + refresh tokens.
2. Given an already-registered email, the system returns HTTP 409 with error code EMAIL_EXISTS.
3. Given a password shorter than 8 characters, the system returns HTTP 400 with VALIDATION_ERROR.
4. The API response never includes the passwordHash field.

---

### US-002: User Login
**Role:** Customer / Restaurant Admin / Rider / Super Admin  
**Action:** Log in with email and password to receive JWT tokens  
**Business Value:** Provides secure authenticated access to role-specific features  
**Priority:** Critical | **Story Points:** 2

**Acceptance Criteria:**
1. Given valid credentials, the system returns HTTP 200 with accessToken, refreshToken, and user object including role.
2. Given an invalid password, the system returns HTTP 401 with INVALID_CREDENTIALS.
3. Given a disabled account, the system returns HTTP 403 with ACCOUNT_DISABLED.
4. The passwordHash field is never present in any login response.

---

### US-003: Session Refresh
**Role:** Any authenticated user  
**Action:** Exchange a valid refresh token for a new access token  
**Business Value:** Maintains user sessions beyond the 15-minute access token lifetime  
**Priority:** Critical | **Story Points:** 2

**Acceptance Criteria:**
1. Given a valid, unexpired refresh token, the system returns a new accessToken.
2. Given an expired or invalid refresh token, the system returns HTTP 401.
3. The old access token becomes unusable after the refresh.
4. Refresh tokens expire after 7 days.

---

### US-004: Logout
**Role:** Any authenticated user  
**Action:** Invalidate the current session  
**Business Value:** Protects user accounts on shared devices  
**Priority:** High | **Story Points:** 1

**Acceptance Criteria:**
1. Given a valid access token, calling POST /api/auth/logout returns HTTP 200.
2. After logout, the refresh token cannot be used to generate a new access token.
3. The frontend clears stored tokens from local storage on logout.
4. The user is redirected to the home/login page after logout.

---

### US-005: Password Change
**Role:** Any authenticated user  
**Action:** Change password by providing the current password and a new password  
**Business Value:** Allows users to maintain account security  
**Priority:** High | **Story Points:** 2

**Acceptance Criteria:**
1. Given the correct current password and a valid new password, the system updates the hash and returns HTTP 200.
2. Given an incorrect current password, the system returns HTTP 401.
3. Given a new password that fails complexity rules, the system returns HTTP 400 with VALIDATION_ERROR.
4. After a password change, the old password no longer authenticates the user.

---

## BROWSE Domain

### US-006: Browse Approved Restaurants
**Role:** Guest / Customer  
**Action:** View a paginated list of active, approved restaurants  
**Business Value:** Core discovery feature that connects customers with available restaurants  
**Priority:** Critical | **Story Points:** 2

**Acceptance Criteria:**
1. The restaurant list endpoint returns only restaurants where isApproved=true and isActive=true.
2. Each restaurant card shows name, cuisine type, image, and minimum order amount.
3. Unapproved or inactive restaurants do not appear in the list.
4. The response includes pagination metadata (total, page, limit).

---

### US-007: Search Restaurants
**Role:** Guest / Customer  
**Action:** Search restaurants by name keyword  
**Business Value:** Helps customers quickly find a specific restaurant  
**Priority:** High | **Story Points:** 2

**Acceptance Criteria:**
1. A search query filters restaurants by name case-insensitively.
2. Searching "burger" returns Burger Palace.
3. A search with no matches returns an empty data array and HTTP 200.
4. The search query is sanitised to prevent injection attacks.

---

### US-008: Filter Restaurants by Cuisine
**Role:** Guest / Customer  
**Action:** Filter the restaurant list by cuisine type  
**Business Value:** Allows customers to find restaurants matching their food preference  
**Priority:** High | **Story Points:** 1

**Acceptance Criteria:**
1. Filtering by cuisineType=Japanese returns only Japanese restaurants.
2. Filtering by cuisineType=Italian returns only Italian restaurants.
3. Combining search and cuisine filter returns restaurants matching both criteria.
4. Filtering by a cuisine with no restaurants returns an empty array.

---

### US-009: View Restaurant Menu
**Role:** Guest / Customer  
**Action:** View a restaurant's menu organised by categories  
**Business Value:** Enables customers to browse items before adding to cart  
**Priority:** Critical | **Story Points:** 2

**Acceptance Criteria:**
1. GET /api/restaurants/:id/menu returns categories, each with their available food items.
2. Food items with isAvailable=false are excluded from the customer-facing menu response.
3. Requesting a non-existent restaurant ID returns HTTP 404.
4. Each item shows name, description, price, and imageUrl.

---

### US-010: View Restaurant Detail
**Role:** Guest / Customer  
**Action:** View a single restaurant's profile including address and hours  
**Business Value:** Gives customers information needed to decide whether to order  
**Priority:** Medium | **Story Points:** 1

**Acceptance Criteria:**
1. GET /api/restaurants/:id returns the restaurant's name, description, cuisineType, address, openingTime, and closingTime.
2. Only approved, active restaurants are publicly accessible.
3. Attempting to access an unapproved restaurant returns HTTP 404.
4. The response does not include the owner's password hash.

---

## CART Domain

### US-011: Add Item to Cart
**Role:** Customer  
**Action:** Add a food item to the cart from a restaurant menu  
**Business Value:** Core ordering flow step — allows customers to build their order  
**Priority:** Critical | **Story Points:** 3

**Acceptance Criteria:**
1. POST /api/cart adds the item and returns the updated cart with itemCount and subtotal.
2. Adding the same item a second time increments its quantity rather than creating a duplicate entry.
3. Adding an item from a different restaurant than items already in the cart returns HTTP 409.
4. Adding an unavailable food item returns HTTP 422.

---

### US-012: Update Cart Item Quantity
**Role:** Customer  
**Action:** Change the quantity of an item already in the cart  
**Business Value:** Allows customers to adjust their order without removing and re-adding items  
**Priority:** High | **Story Points:** 2

**Acceptance Criteria:**
1. PATCH /api/cart/:itemId with a valid quantity updates the item and returns the revised cart.
2. Setting quantity to 0 or less removes the item from the cart.
3. Updating a cart item that belongs to another user returns HTTP 403.
4. The subtotal recalculates correctly after a quantity change.

---

### US-013: Remove Item from Cart
**Role:** Customer  
**Action:** Delete a single item from the cart  
**Business Value:** Lets customers correct mistakes before checkout  
**Priority:** High | **Story Points:** 1

**Acceptance Criteria:**
1. DELETE /api/cart/:itemId removes the specific item and returns the updated cart.
2. If removing the last item, the cart becomes empty (itemCount=0, subtotal=0).
3. Attempting to remove an item from another user's cart returns HTTP 403.
4. The cart state is consistent after removal (no orphaned records).

---

### US-014: Clear Cart
**Role:** Customer  
**Action:** Remove all items from the cart at once  
**Business Value:** Gives customers a quick way to start their order over  
**Priority:** Medium | **Story Points:** 1

**Acceptance Criteria:**
1. DELETE /api/cart removes all items and returns HTTP 200 with an empty cart.
2. After clearing, GET /api/cart returns an empty items array.
3. Only the authenticated customer can clear their own cart.
4. Clearing an already-empty cart returns HTTP 200 without error.

---

### US-015: Apply Coupon to Cart
**Role:** Customer  
**Action:** Validate and apply a discount coupon before checkout  
**Business Value:** Increases order conversion by giving customers savings  
**Priority:** High | **Story Points:** 3

**Acceptance Criteria:**
1. POST /api/coupons/validate with a valid code and subtotal meeting the minimum returns the discount amount.
2. SAVE10 (10% PERCENTAGE coupon) on a $20 subtotal returns discountAmount=2.00.
3. A non-existent coupon code returns HTTP 422 with COUPON_INVALID.
4. A subtotal below the coupon's minOrderAmount returns HTTP 422 with COUPON_MIN_NOT_MET.

---

## ORDER Domain

### US-016: Place Order (COD)
**Role:** Customer  
**Action:** Submit the cart as an order with Cash on Delivery payment  
**Business Value:** Converts cart into a revenue-generating order  
**Priority:** Critical | **Story Points:** 5

**Acceptance Criteria:**
1. POST /api/orders with a valid cart, delivery address, and paymentMethod=CASH creates an order in PENDING status.
2. The order total follows the formula: subtotal − discount + tax(10%) + deliveryFee($2.99 or $0 if subtotal ≥ $30).
3. Orders below the $10.00 minimum order amount return HTTP 422.
4. Placing an order clears the customer's cart.

---

### US-017: Place Order (Card)
**Role:** Customer  
**Action:** Submit the cart as an order with simulated card payment  
**Business Value:** Provides card payment option, always succeeds in the simulated environment  
**Priority:** High | **Story Points:** 3

**Acceptance Criteria:**
1. POST /api/orders with paymentMethod=CARD creates an order and simulates a successful payment.
2. The payment record is created with status=PAID and a transactionRef.
3. The order is created in PENDING status regardless of payment method.
4. Card payment does not require a real card number — the simulation always succeeds.

---

### US-018: Order Pricing Calculations
**Role:** Customer  
**Action:** See correct tax, delivery fee, and total calculated at checkout  
**Business Value:** Ensures financial accuracy and customer trust  
**Priority:** Critical | **Story Points:** 2

**Acceptance Criteria:**
1. For a subtotal of $20, discount=$0: taxAmount=$2.00, deliveryFee=$2.99, total=$24.99.
2. For a subtotal of $30 or more: deliveryFee=$0.00 (free delivery).
3. Tax applies to (subtotal − discount), not the full subtotal.
4. All monetary values are rounded to 2 decimal places.

---

### US-019: Track Order Status
**Role:** Customer  
**Action:** View the real-time status of a placed order  
**Business Value:** Reduces support load and keeps customers informed  
**Priority:** High | **Story Points:** 3

**Acceptance Criteria:**
1. GET /api/orders/:id returns the current status and status history timeline.
2. The order status progresses through: PENDING → ACCEPTED → PREPARING → READY_FOR_PICKUP → PICKED_UP → DELIVERED.
3. Status updates are reflected within the polling interval (≤5 seconds).
4. Only the order owner can view the order details (HTTP 403 for other users).

---

### US-020: Cancel Order
**Role:** Customer  
**Action:** Cancel an order that is still in PENDING status  
**Business Value:** Gives customers control over mistaken orders before restaurant accepts  
**Priority:** High | **Story Points:** 2

**Acceptance Criteria:**
1. POST /api/orders/:id/cancel on a PENDING order changes status to CANCELLED and returns HTTP 200.
2. Attempting to cancel an ACCEPTED or later order returns HTTP 422 with ORDER_NOT_CANCELLABLE.
3. Only the order's customer can cancel (HTTP 403 for other users).
4. CARD payment orders that are cancelled do not generate a charge (payment status remains PENDING).

---

### US-021: View Order History
**Role:** Customer  
**Action:** View a paginated list of all past orders  
**Business Value:** Lets customers reorder favourites and track spending  
**Priority:** High | **Story Points:** 2

**Acceptance Criteria:**
1. GET /api/orders returns a paginated list of the authenticated customer's orders.
2. Each entry shows order ID, restaurant name, status, total, and placed date.
3. Orders are sorted newest-first by default.
4. Pagination parameters (page, limit) are respected.

---

### US-022: Leave a Review
**Role:** Customer  
**Action:** Submit a star rating and comment after a DELIVERED order  
**Business Value:** Builds trust and restaurant reputation  
**Priority:** Medium | **Story Points:** 2

**Acceptance Criteria:**
1. POST /api/orders/:id/review on a DELIVERED order creates a review with rating (1–5) and comment.
2. Attempting to review a non-DELIVERED order returns HTTP 422.
3. Submitting a second review for the same order returns HTTP 409.
4. The review is associated with both the customer and the restaurant.

---

## RESTAURANT Domain

### US-023: Manage Restaurant Profile
**Role:** Restaurant Admin  
**Action:** View and update the restaurant's details (name, hours, description, image)  
**Business Value:** Keeps restaurant information accurate for customers  
**Priority:** High | **Story Points:** 2

**Acceptance Criteria:**
1. GET /api/restaurants/:id returns the restaurant's current profile data.
2. PATCH /api/restaurants/:id/profile (authenticated as the restaurant admin) updates and returns the modified profile.
3. A restaurant admin can only update their own restaurant (HTTP 403 for other restaurants).
4. Required fields (name, cuisineType) cannot be set to null or empty.

---

### US-024: Manage Menu Categories
**Role:** Restaurant Admin  
**Action:** Create, update, and delete food categories for the restaurant menu  
**Business Value:** Organises the menu to improve customer browsing  
**Priority:** High | **Story Points:** 3

**Acceptance Criteria:**
1. POST /api/restaurants/:id/categories creates a new category and returns HTTP 201.
2. PATCH /api/restaurants/:id/categories/:catId updates the category name or sort order.
3. DELETE /api/restaurants/:id/categories/:catId removes the category (and cascades to items).
4. Category operations are restricted to the restaurant's admin (HTTP 403 otherwise).

---

### US-025: Manage Food Items
**Role:** Restaurant Admin  
**Action:** Add, update, toggle availability, and delete food items within categories  
**Business Value:** Keeps the menu current, preventing orders for unavailable items  
**Priority:** High | **Story Points:** 3

**Acceptance Criteria:**
1. POST /api/restaurants/:id/categories/:catId/items creates a food item and returns HTTP 201.
2. PATCH /api/restaurants/:id/items/:itemId/availability toggles the isAvailable flag.
3. Items with isAvailable=false are hidden from the customer-facing menu.
4. Only the restaurant's admin can manage items (HTTP 403 for other roles).

---

### US-026: Accept or Reject Orders
**Role:** Restaurant Admin  
**Action:** Accept or reject incoming PENDING orders  
**Business Value:** Gives restaurants control over capacity and ingredient availability  
**Priority:** Critical | **Story Points:** 3

**Acceptance Criteria:**
1. PATCH /api/restaurant/orders/:id/status with status=ACCEPTED transitions the order from PENDING.
2. PATCH with status=REJECTED transitions a PENDING order to REJECTED.
3. Rejecting a CARD payment order sets the payment status to REFUNDED.
4. Attempting an invalid status transition returns HTTP 422 with INVALID_STATUS_TRANSITION.

---

### US-027: Update Preparation Status
**Role:** Restaurant Admin  
**Action:** Move accepted orders through PREPARING → READY_FOR_PICKUP  
**Business Value:** Keeps riders and customers informed of preparation progress  
**Priority:** Critical | **Story Points:** 2

**Acceptance Criteria:**
1. Status transition ACCEPTED → PREPARING is permitted and returns HTTP 200.
2. Status transition PREPARING → READY_FOR_PICKUP triggers automatic rider assignment.
3. Automatic rider assignment picks the first available rider.
4. If no rider is available, the order remains READY_FOR_PICKUP without assignment.

---

## RIDER Domain

### US-028: Manage Rider Availability
**Role:** Rider  
**Action:** Toggle availability online/offline  
**Business Value:** Controls whether the rider receives automatic delivery assignments  
**Priority:** High | **Story Points:** 2

**Acceptance Criteria:**
1. PATCH /api/rider/profile/availability with isAvailable=true sets the rider online.
2. PATCH with isAvailable=false sets the rider offline; they receive no new assignments.
3. Availability is restored to true after a delivery is completed.
4. Only the authenticated rider can change their own availability.

---

### US-029: Accept Assignment and Update Delivery Status
**Role:** Rider  
**Action:** Accept a delivery assignment and progress through pickup and delivery  
**Business Value:** Closes the order loop and completes the customer experience  
**Priority:** Critical | **Story Points:** 5

**Acceptance Criteria:**
1. PATCH /api/rider/assignments/:id/status with status=ACCEPTED updates the assignment and transitions the order to PICKED_UP when status=PICKED_UP.
2. PATCH with status=DELIVERED transitions the order to DELIVERED and marks COD payment as PAID.
3. After delivery, the rider's isAvailable flag is set back to true.
4. GET /api/rider/assignments returns the rider's assignment list.

---

## ADMIN Domain

### US-030: Super Admin Platform Management
**Role:** Super Admin  
**Action:** Manage users, approve restaurants, manage coupons, and view reports  
**Business Value:** Provides operational oversight and control over the entire platform  
**Priority:** Critical | **Story Points:** 8

**Acceptance Criteria:**
1. GET /api/admin/users returns all users; filtering by role returns only users of that role.
2. PATCH /api/admin/users/:id/status toggles a user's isActive flag (disable/enable account).
3. PATCH /api/admin/restaurants/:id/approve sets a restaurant's isApproved=true; PATCH …/suspend sets isActive=false.
4. POST /api/admin/coupons creates a new coupon; PATCH …/:id/deactivate sets its isActive=false.
