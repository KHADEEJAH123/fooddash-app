# FoodDash — Test Cases

**Project:** FoodDash Food Delivery Application  
**Total Test Cases:** 75  
**Last Updated:** 2026-12-06  

---

## AUTH Test Cases (TC-AUTH-001 to TC-AUTH-017)

## TC-AUTH-001: Successful Customer Registration
**User Story:** US-001 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** Email test-new@example.com not registered  
**Steps:**
1. POST /api/auth/register with firstName="Test", lastName="User", email="test-new@example.com", password="Password1!", phone="5551234567"
2. Verify HTTP 201 status code
3. Verify response.data.accessToken is a non-empty string
4. Verify response.data.user.role equals "CUSTOMER"
5. Verify response.data.user.passwordHash is undefined
**Expected Result:** Account created, JWT tokens returned, password hash not exposed  
**Status:** Not Run

---

## TC-AUTH-002: Duplicate Email Registration
**User Story:** US-001 | **Priority:** Critical | **Type:** Negative  
**Preconditions:** admin@foodapp.com is already registered  
**Steps:**
1. POST /api/auth/register with email="admin@foodapp.com", password="Password1!", firstName="X", lastName="Y", phone="5559990002"
2. Verify HTTP 409 status code
3. Verify response.error.code equals "EMAIL_EXISTS"
**Expected Result:** Registration rejected with EMAIL_EXISTS error  
**Status:** Not Run

---

## TC-AUTH-003: Registration — Password Too Short
**User Story:** US-001 | **Priority:** Critical | **Type:** Negative  
**Preconditions:** None  
**Steps:**
1. POST /api/auth/register with password="short", valid email, firstName, lastName, phone
2. Verify HTTP 400 status code
3. Verify response.error.code equals "VALIDATION_ERROR"
**Expected Result:** Registration rejected with validation error for password length  
**Status:** Not Run

---

## TC-AUTH-004: Registration — Missing Required Field
**User Story:** US-001 | **Priority:** High | **Type:** Negative  
**Preconditions:** None  
**Steps:**
1. POST /api/auth/register with email and password but no firstName
2. Verify HTTP 400 status code
3. Verify response.error.code equals "VALIDATION_ERROR"
**Expected Result:** Registration rejected, missing field reported  
**Status:** Not Run

---

## TC-AUTH-005: Successful Admin Login
**User Story:** US-002 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** admin@foodapp.com seeded with password Admin@123  
**Steps:**
1. POST /api/auth/login with email="admin@foodapp.com", password="Admin@123"
2. Verify HTTP 200 status code
3. Verify response.data.user.role equals "SUPER_ADMIN"
4. Verify response.data.accessToken is non-empty
5. Verify response.data.refreshToken is non-empty
6. Verify response.data.user.passwordHash is undefined
**Expected Result:** Admin authenticated, both tokens returned, role is SUPER_ADMIN  
**Status:** Not Run

---

## TC-AUTH-006: Login — Wrong Password
**User Story:** US-002 | **Priority:** Critical | **Type:** Negative  
**Preconditions:** admin@foodapp.com is registered  
**Steps:**
1. POST /api/auth/login with email="admin@foodapp.com", password="wrongpassword"
2. Verify HTTP 401 status code
3. Verify response.error.code equals "INVALID_CREDENTIALS"
**Expected Result:** Login rejected with INVALID_CREDENTIALS  
**Status:** Not Run

---

## TC-AUTH-007: Login — Non-existent Email
**User Story:** US-002 | **Priority:** High | **Type:** Negative  
**Preconditions:** nobody@nowhere.com is not registered  
**Steps:**
1. POST /api/auth/login with email="nobody@nowhere.com", password="Password1!"
2. Verify HTTP 401 status code
3. Verify response.error.code equals "INVALID_CREDENTIALS"
4. Verify error message does not reveal whether email exists
**Expected Result:** Generic credentials error (no email enumeration)  
**Status:** Not Run

---

## TC-AUTH-008: Login — Disabled Account
**User Story:** US-002 | **Priority:** High | **Type:** Negative  
**Preconditions:** A user account has isActive=false (disabled via admin)  
**Steps:**
1. POST /api/auth/login with the disabled account credentials
2. Verify HTTP 403 status code
3. Verify response.error.code equals "ACCOUNT_DISABLED"
**Expected Result:** Login rejected with ACCOUNT_DISABLED  
**Status:** Not Run

---

## TC-AUTH-009: Refresh Token — Valid Token
**User Story:** US-003 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** customer1@test.com is logged in and has a valid refresh token  
**Steps:**
1. POST /api/auth/login with email="customer1@test.com", password="Customer@123" to get refreshToken
2. POST /api/auth/refresh with body { refreshToken }
3. Verify HTTP 200 status code
4. Verify response.data.accessToken is a non-empty string
**Expected Result:** New access token returned successfully  
**Status:** Not Run

---

## TC-AUTH-010: Refresh Token — Invalid Token
**User Story:** US-003 | **Priority:** High | **Type:** Negative  
**Preconditions:** None  
**Steps:**
1. POST /api/auth/refresh with body { refreshToken: "not-a-valid-token" }
2. Verify HTTP 401 status code
**Expected Result:** Refresh rejected with authentication error  
**Status:** Not Run

---

## TC-AUTH-011: Logout
**User Story:** US-004 | **Priority:** High | **Type:** Positive  
**Preconditions:** customer1@test.com is logged in  
**Steps:**
1. POST /api/auth/login to obtain accessToken
2. POST /api/auth/logout with Authorization: Bearer {accessToken}
3. Verify HTTP 200 status code
**Expected Result:** Logout successful  
**Status:** Not Run

---

## TC-AUTH-012: Password Change — Success
**User Story:** US-005 | **Priority:** High | **Type:** Positive  
**Preconditions:** customer4@test.com is logged in  
**Steps:**
1. POST /api/auth/login for customer4@test.com / Customer@123 to get token
2. POST /api/auth/change-password with { currentPassword: "Customer@123", newPassword: "NewPass1!" }, Authorization header
3. Verify HTTP 200 status code
4. POST /api/auth/login again with new password NewPass1! — verify HTTP 200
5. POST /api/auth/login with old password Customer@123 — verify HTTP 401
**Expected Result:** Password updated; old password rejected; new password accepted  
**Status:** Not Run

---

## TC-AUTH-013: Password Change — Wrong Current Password
**User Story:** US-005 | **Priority:** High | **Type:** Negative  
**Preconditions:** customer1@test.com is logged in  
**Steps:**
1. POST /api/auth/login for customer1@test.com to get token
2. POST /api/auth/change-password with { currentPassword: "WrongPass1!", newPassword: "NewPass1!" }
3. Verify HTTP 401 status code
**Expected Result:** Password change rejected  
**Status:** Not Run

---

## TC-AUTH-014: Protected Endpoint Without Token
**User Story:** US-002 | **Priority:** Critical | **Type:** Negative  
**Preconditions:** None  
**Steps:**
1. GET /api/customers/profile with no Authorization header
2. Verify HTTP 401 status code
**Expected Result:** Unauthenticated request rejected  
**Status:** Not Run

---

## TC-AUTH-015: Customer Login Redirects to Restaurants
**User Story:** US-002 | **Priority:** High | **Type:** Positive  
**Preconditions:** Frontend running, customer1@test.com is registered  
**Steps:**
1. Navigate to /login
2. Enter email=customer1@test.com, password=Customer@123
3. Click Sign In button
4. Verify URL changes to /restaurants
**Expected Result:** Customer redirected to restaurant browse page  
**Status:** Not Run

---

## TC-AUTH-016: Admin Login Redirects to Admin Dashboard
**User Story:** US-002 | **Priority:** High | **Type:** Positive  
**Preconditions:** Frontend running, admin@foodapp.com is registered  
**Steps:**
1. Navigate to /login
2. Enter email=admin@foodapp.com, password=Admin@123
3. Click Sign In button
4. Verify URL changes to /admin
5. Verify "Admin Overview" heading is visible
**Expected Result:** Admin redirected to admin dashboard  
**Status:** Not Run

---

## TC-AUTH-017: Protected Route Redirect When Unauthenticated
**User Story:** US-002 | **Priority:** High | **Type:** Negative  
**Preconditions:** Frontend running, user not logged in  
**Steps:**
1. Navigate directly to /orders (authenticated route)
2. Verify URL changes to /login
**Expected Result:** Unauthenticated user redirected to login page  
**Status:** Not Run

---

## BROWSE Test Cases (TC-BROWSE-001 to TC-BROWSE-010)

## TC-BROWSE-001: List Returns Approved Restaurants Only
**User Story:** US-006 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** Database seeded with 5 approved restaurants  
**Steps:**
1. GET /api/restaurants (no auth required)
2. Verify HTTP 200 status code
3. Verify response.data.data contains at least 5 restaurants
4. For each restaurant, verify isApproved=true and isActive=true
**Expected Result:** Only approved, active restaurants returned  
**Status:** Not Run

---

## TC-BROWSE-002: Search is Case-Insensitive
**User Story:** US-007 | **Priority:** High | **Type:** Positive  
**Preconditions:** Burger Palace is in the database  
**Steps:**
1. GET /api/restaurants?search=BURGER
2. Verify HTTP 200 and at least 1 result
3. GET /api/restaurants?search=burger
4. Verify same result count as step 2
5. Verify response.data.data[0].name contains "Burger"
**Expected Result:** Case-insensitive search returns Burger Palace in both cases  
**Status:** Not Run

---

## TC-BROWSE-003: Cuisine Filter — Japanese
**User Story:** US-008 | **Priority:** High | **Type:** Positive  
**Preconditions:** Sushi Garden (Japanese) is seeded  
**Steps:**
1. GET /api/restaurants?cuisineType=Japanese
2. Verify HTTP 200 status code
3. Verify exactly 1 restaurant returned
4. Verify restaurant.cuisineType equals "Japanese"
**Expected Result:** Only Japanese restaurant (Sushi Garden) returned  
**Status:** Not Run

---

## TC-BROWSE-004: Cuisine Filter — Italian
**User Story:** US-008 | **Priority:** High | **Type:** Positive  
**Preconditions:** Bella Italia (Italian) is seeded  
**Steps:**
1. GET /api/restaurants?cuisineType=Italian
2. Verify HTTP 200 status code
3. Verify at least 1 restaurant returned
4. Verify all returned restaurants have cuisineType="Italian"
**Expected Result:** Only Italian restaurant (Bella Italia) returned  
**Status:** Not Run

---

## TC-BROWSE-005: Restaurant Menu Returns Categories with Items
**User Story:** US-009 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** Burger Palace is seeded with categories and items  
**Steps:**
1. GET /api/restaurants to find Burger Palace's id
2. GET /api/restaurants/{id}/menu
3. Verify HTTP 200 status code
4. Verify response.data.categories has at least 3 categories
5. For each category, verify items array has at least 1 item
**Expected Result:** Menu returned with categories and items  
**Status:** Not Run

---

## TC-BROWSE-006: Unknown Restaurant Returns 404
**User Story:** US-009 | **Priority:** High | **Type:** Negative  
**Preconditions:** Restaurant ID 999999 does not exist  
**Steps:**
1. GET /api/restaurants/999999
2. Verify HTTP 404 status code
**Expected Result:** 404 returned for non-existent restaurant  
**Status:** Not Run

---

## TC-BROWSE-007: Unavailable Items Hidden from Public Menu
**User Story:** US-009 | **Priority:** High | **Type:** Positive  
**Preconditions:** At least one item has isAvailable=false  
**Steps:**
1. GET /api/restaurants/{id}/menu
2. Collect all item IDs
3. Query database (or admin endpoint) to verify no returned item has isAvailable=false
**Expected Result:** Unavailable items are not included in menu response  
**Status:** Not Run

---

## TC-BROWSE-008: Search Returns Empty Array for No Match
**User Story:** US-007 | **Priority:** Medium | **Type:** Positive  
**Preconditions:** No restaurant named "xyznonexistent"  
**Steps:**
1. GET /api/restaurants?search=xyznonexistent
2. Verify HTTP 200 status code
3. Verify response.data.data is an empty array
4. Verify response.data.pagination.total equals 0
**Expected Result:** Empty result with 200 OK (not an error)  
**Status:** Not Run

---

## TC-BROWSE-009: Pagination Parameters Work
**User Story:** US-006 | **Priority:** Medium | **Type:** Positive  
**Preconditions:** 5 restaurants seeded  
**Steps:**
1. GET /api/restaurants?page=1&limit=2
2. Verify HTTP 200 and exactly 2 restaurants returned
3. Verify pagination.total >= 5
4. GET /api/restaurants?page=2&limit=2
5. Verify 2 different restaurants returned
**Expected Result:** Pagination limits and pages results correctly  
**Status:** Not Run

---

## TC-BROWSE-010: Restaurant Detail Shows Full Information
**User Story:** US-010 | **Priority:** Medium | **Type:** Positive  
**Preconditions:** Burger Palace is seeded  
**Steps:**
1. GET /api/restaurants to find Burger Palace's id
2. GET /api/restaurants/{id}
3. Verify HTTP 200
4. Verify response includes name, description, cuisineType, address, openingTime, closingTime
5. Verify passwordHash not in response
**Expected Result:** Full restaurant detail returned without sensitive fields  
**Status:** Not Run

---

## CART Test Cases (TC-CART-001 to TC-CART-010)

## TC-CART-001: Add Item to Cart
**User Story:** US-011 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** customer2@test.com logged in, cart cleared, first item ID known  
**Steps:**
1. DELETE /api/cart to clear
2. POST /api/cart with { foodItemId: {firstItemId}, quantity: 2 }
3. Verify HTTP 200 status code
4. Verify response.data.itemCount equals 2
5. Verify response.data.subtotal is greater than 0
**Expected Result:** Item added, cart totals updated  
**Status:** Not Run

---

## TC-CART-002: Adding Same Item Increments Quantity
**User Story:** US-011 | **Priority:** High | **Type:** Positive  
**Preconditions:** customer2@test.com has 2 of item X in cart  
**Steps:**
1. POST /api/cart with { foodItemId: {sameItemId}, quantity: 1 }
2. Verify HTTP 200
3. Verify response.data.itemCount equals 3 (previous 2 + 1 new)
**Expected Result:** Quantity incremented, not a new duplicate entry  
**Status:** Not Run

---

## TC-CART-003: Cross-Restaurant Add Blocked
**User Story:** US-011 | **Priority:** Critical | **Type:** Negative  
**Preconditions:** customer2@test.com has items from Restaurant A in cart  
**Steps:**
1. Find an item from a different restaurant (Restaurant B)
2. POST /api/cart with that item's id
3. Verify HTTP 409 status code
**Expected Result:** Cross-restaurant cart conflict error returned  
**Status:** Not Run

---

## TC-CART-004: Adding Unavailable Item Returns Error
**User Story:** US-011 | **Priority:** High | **Type:** Negative  
**Preconditions:** A food item with isAvailable=false exists  
**Steps:**
1. Clear cart
2. POST /api/cart with { foodItemId: {unavailableItemId}, quantity: 1 }
3. Verify HTTP 422 status code
**Expected Result:** Unavailable item cannot be added to cart  
**Status:** Not Run

---

## TC-CART-005: Update Cart Item Quantity
**User Story:** US-012 | **Priority:** High | **Type:** Positive  
**Preconditions:** customer has item in cart with known cartItem id  
**Steps:**
1. PATCH /api/cart/{cartItemId} with { quantity: 5 }
2. Verify HTTP 200
3. Verify updated quantity in cart response
**Expected Result:** Quantity updated, subtotal recalculated  
**Status:** Not Run

---

## TC-CART-006: Remove Last Item Makes Cart Empty
**User Story:** US-013 | **Priority:** High | **Type:** Positive  
**Preconditions:** Customer has exactly 1 item in cart  
**Steps:**
1. DELETE /api/cart/{cartItemId}
2. Verify HTTP 200
3. GET /api/cart — verify itemCount=0 and subtotal=0
**Expected Result:** Cart is empty after removing the last item  
**Status:** Not Run

---

## TC-CART-007: Clear Cart
**User Story:** US-014 | **Priority:** High | **Type:** Positive  
**Preconditions:** customer2@test.com has items in cart  
**Steps:**
1. DELETE /api/cart
2. Verify HTTP 200
3. GET /api/cart — verify empty items array
**Expected Result:** All cart items removed  
**Status:** Not Run

---

## TC-CART-008: Cart Requires Authentication
**User Story:** US-011 | **Priority:** Critical | **Type:** Negative  
**Preconditions:** No auth token  
**Steps:**
1. GET /api/cart with no Authorization header
2. Verify HTTP 401 status code
**Expected Result:** Unauthenticated cart access rejected  
**Status:** Not Run

---

## TC-CART-009: Cart Subtotal Recalculates After Update
**User Story:** US-012 | **Priority:** High | **Type:** Positive  
**Preconditions:** Customer has 1 item at $12.99 in cart  
**Steps:**
1. GET /api/cart — note current subtotal
2. PATCH /api/cart/{itemId} with { quantity: 3 }
3. Verify new subtotal equals item.price × 3
**Expected Result:** Subtotal reflects updated quantity accurately  
**Status:** Not Run

---

## TC-CART-010: Get Cart Returns Current State
**User Story:** US-011 | **Priority:** Medium | **Type:** Positive  
**Preconditions:** customer2@test.com is logged in  
**Steps:**
1. GET /api/cart with valid auth token
2. Verify HTTP 200 status code
3. Verify response has items array and subtotal field
**Expected Result:** Cart state returned successfully  
**Status:** Not Run

---

## COUPON Test Cases (TC-COUP-001 to TC-COUP-006)

## TC-COUP-001: Valid Percentage Coupon
**User Story:** US-015 | **Priority:** High | **Type:** Positive  
**Preconditions:** SAVE10 coupon seeded (10%, min $15)  
**Steps:**
1. POST /api/coupons/validate with { code: "SAVE10", subtotal: 20.00 }
2. Verify HTTP 200 status code
3. Verify response.data.discountAmount equals 2.00
4. Verify response.data.coupon.type equals "PERCENTAGE"
**Expected Result:** 10% of $20 = $2.00 discount returned  
**Status:** Not Run

---

## TC-COUP-002: Valid Fixed Amount Coupon
**User Story:** US-015 | **Priority:** High | **Type:** Positive  
**Preconditions:** FLAT5 coupon seeded ($5 off, min $20)  
**Steps:**
1. POST /api/coupons/validate with { code: "FLAT5", subtotal: 25.00 }
2. Verify HTTP 200 status code
3. Verify response.data.discountAmount equals 5.00
**Expected Result:** Fixed $5 discount returned  
**Status:** Not Run

---

## TC-COUP-003: Invalid Coupon Code
**User Story:** US-015 | **Priority:** High | **Type:** Negative  
**Preconditions:** Coupon "NONEXISTENT" does not exist  
**Steps:**
1. POST /api/coupons/validate with { code: "NONEXISTENT", subtotal: 20.00 }
2. Verify HTTP 422 status code
3. Verify response.error.code equals "COUPON_INVALID"
**Expected Result:** Invalid coupon code rejected  
**Status:** Not Run

---

## TC-COUP-004: Coupon Below Minimum Order Amount
**User Story:** US-015 | **Priority:** High | **Type:** Negative  
**Preconditions:** FLAT5 coupon requires min $20 order  
**Steps:**
1. POST /api/coupons/validate with { code: "FLAT5", subtotal: 10.00 }
2. Verify HTTP 422 status code
3. Verify response.error.code equals "COUPON_MIN_NOT_MET"
**Expected Result:** Coupon rejected for insufficient subtotal  
**Status:** Not Run

---

## TC-COUP-005: Expired Coupon Returns Error
**User Story:** US-015 | **Priority:** High | **Type:** Negative  
**Preconditions:** An expired coupon exists in the database  
**Steps:**
1. POST /api/coupons/validate with expired coupon code and valid subtotal
2. Verify HTTP 422 status code
3. Verify response.error.code is COUPON_INVALID or COUPON_EXPIRED
**Expected Result:** Expired coupon rejected  
**Status:** Not Run

---

## TC-COUP-006: Coupon Usage Limit Reached
**User Story:** US-015 | **Priority:** Medium | **Type:** Negative  
**Preconditions:** A coupon with maxUses exhausted (usesCount >= maxUses)  
**Steps:**
1. POST /api/coupons/validate with the exhausted coupon code
2. Verify HTTP 422 status code
3. Verify appropriate error code returned (COUPON_INVALID or COUPON_LIMIT_REACHED)
**Expected Result:** Over-limit coupon rejected  
**Status:** Not Run

---

## ORDER Test Cases (TC-ORD-001 to TC-ORD-012)

## TC-ORD-001: Place Order with COD Payment
**User Story:** US-016 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** Customer logged in with items in cart and a delivery address  
**Steps:**
1. POST /api/orders with { deliveryAddressId, paymentMethod: "CASH" }
2. Verify HTTP 201 status code
3. Verify response.data.status equals "PENDING"
4. Verify response.data.paymentMethod equals "CASH"
5. GET /api/cart — verify cart is empty after order
**Expected Result:** Order created in PENDING status, cart cleared  
**Status:** Not Run

---

## TC-ORD-002: Place Order with Card Payment
**User Story:** US-017 | **Priority:** High | **Type:** Positive  
**Preconditions:** Customer logged in with items in cart and a delivery address  
**Steps:**
1. POST /api/orders with { deliveryAddressId, paymentMethod: "CARD" }
2. Verify HTTP 201 status code
3. Verify response.data.paymentMethod equals "CARD"
4. Verify response.data.paymentStatus equals "PAID"
5. Verify order contains a transactionRef
**Expected Result:** Order created, card payment simulated as PAID  
**Status:** Not Run

---

## TC-ORD-003: Correct Tax Calculation — Below Free Delivery Threshold
**User Story:** US-018 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** subtotal = $20, no discount  
**Steps:**
1. Use pricing utility or place an order with subtotal $20
2. Verify taxAmount = $2.00 (20 × 0.10)
3. Verify deliveryFee = $2.99
4. Verify totalAmount = $24.99 (20 + 2.00 + 2.99)
**Expected Result:** Tax and delivery fee calculated correctly  
**Status:** Not Run

---

## TC-ORD-004: Free Delivery at $30 Threshold
**User Story:** US-018 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** subtotal >= $30  
**Steps:**
1. Use pricing utility with subtotal = $30, discountAmount = $0
2. Verify deliveryFee = $0.00
3. Verify taxAmount = $3.00
4. Verify totalAmount = $33.00
**Expected Result:** Free delivery applied at exactly $30 subtotal  
**Status:** Not Run

---

## TC-ORD-005: Order Below Minimum Amount Rejected
**User Story:** US-016 | **Priority:** Critical | **Type:** Negative  
**Preconditions:** Customer has cart with subtotal below $10  
**Steps:**
1. Add items totalling less than $10 to cart
2. POST /api/orders with valid address and payment method
3. Verify HTTP 422 status code
4. Verify error references minimum order amount
**Expected Result:** Order rejected for below-minimum subtotal  
**Status:** Not Run

---

## TC-ORD-006: Order with Empty Cart Rejected
**User Story:** US-016 | **Priority:** High | **Type:** Negative  
**Preconditions:** Customer has an empty cart  
**Steps:**
1. DELETE /api/cart to ensure cart is empty
2. POST /api/orders with valid address and payment method
3. Verify HTTP 422 status code
**Expected Result:** Order placement rejected for empty cart  
**Status:** Not Run

---

## TC-ORD-007: Cancel PENDING Order
**User Story:** US-020 | **Priority:** High | **Type:** Positive  
**Preconditions:** A PENDING order exists for the customer  
**Steps:**
1. POST /api/orders/{pendingOrderId}/cancel
2. Verify HTTP 200 status code
3. GET /api/orders/{pendingOrderId} — verify status equals "CANCELLED"
**Expected Result:** Order successfully cancelled  
**Status:** Not Run

---

## TC-ORD-008: Cancel ACCEPTED Order Fails
**User Story:** US-020 | **Priority:** High | **Type:** Negative  
**Preconditions:** An ACCEPTED order exists  
**Steps:**
1. POST /api/orders/{acceptedOrderId}/cancel
2. Verify HTTP 422 status code
3. Verify response.error.code equals "ORDER_NOT_CANCELLABLE"
**Expected Result:** Cancellation of accepted order blocked  
**Status:** Not Run

---

## TC-ORD-009: Review a Delivered Order
**User Story:** US-022 | **Priority:** High | **Type:** Positive  
**Preconditions:** A DELIVERED order exists for customer1@test.com (seeded)  
**Steps:**
1. POST /api/orders/{deliveredOrderId}/review with { rating: 5, comment: "Great food!" }
2. Verify HTTP 201 status code
3. Verify review is associated with the restaurant
**Expected Result:** Review submitted successfully  
**Status:** Not Run

---

## TC-ORD-010: Review Non-Delivered Order Fails
**User Story:** US-022 | **Priority:** High | **Type:** Negative  
**Preconditions:** A PENDING order exists  
**Steps:**
1. POST /api/orders/{pendingOrderId}/review with { rating: 4, comment: "Too early!" }
2. Verify HTTP 422 status code
**Expected Result:** Review rejected for non-delivered order  
**Status:** Not Run

---

## TC-ORD-011: Duplicate Review Rejected
**User Story:** US-022 | **Priority:** Medium | **Type:** Negative  
**Preconditions:** A DELIVERED order already has a review (seeded data)  
**Steps:**
1. POST /api/orders/{alreadyReviewedOrderId}/review with { rating: 3, comment: "Second review" }
2. Verify HTTP 409 status code
**Expected Result:** Duplicate review rejected  
**Status:** Not Run

---

## TC-ORD-012: Order History Pagination
**User Story:** US-021 | **Priority:** Medium | **Type:** Positive  
**Preconditions:** Customer has at least 2 orders  
**Steps:**
1. GET /api/orders?page=1&limit=1
2. Verify HTTP 200 and exactly 1 order in data
3. GET /api/orders?page=2&limit=1
4. Verify a different order returned
5. Verify pagination metadata (total, page) is present
**Expected Result:** Paginated order history returned correctly  
**Status:** Not Run

---

## RESTAURANT Test Cases (TC-REST-001 to TC-REST-010)

## TC-REST-001: Restaurant Admin Accepts an Order
**User Story:** US-026 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** A PENDING order exists for Burger Palace restaurant  
**Steps:**
1. Login as owner@burgerpalace.com
2. PATCH /api/restaurant/orders/{pendingOrderId}/status with { status: "ACCEPTED" }
3. Verify HTTP 200 status code
4. Verify response.data.status equals "ACCEPTED"
**Expected Result:** Order transitions to ACCEPTED  
**Status:** Not Run

---

## TC-REST-002: Reject CARD Order Marks Payment as REFUNDED
**User Story:** US-026 | **Priority:** High | **Type:** Positive  
**Preconditions:** A PENDING order with paymentMethod=CARD exists  
**Steps:**
1. Login as restaurant admin
2. PATCH /api/restaurant/orders/{cardOrderId}/status with { status: "REJECTED" }
3. Verify HTTP 200
4. Verify order status equals "REJECTED"
5. Verify payment record status equals "REFUNDED"
**Expected Result:** Card order rejection sets payment to REFUNDED  
**Status:** Not Run

---

## TC-REST-003: Invalid Status Transition Rejected
**User Story:** US-026 | **Priority:** High | **Type:** Negative  
**Preconditions:** An ACCEPTED order exists  
**Steps:**
1. PATCH /api/restaurant/orders/{acceptedOrderId}/status with { status: "PENDING" }
2. Verify HTTP 422 status code
3. Verify response.error.code equals "INVALID_STATUS_TRANSITION"
**Expected Result:** Backwards status transition rejected  
**Status:** Not Run

---

## TC-REST-004: ACCEPTED to PREPARING Transition
**User Story:** US-027 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** An ACCEPTED order exists  
**Steps:**
1. PATCH /api/restaurant/orders/{acceptedOrderId}/status with { status: "PREPARING" }
2. Verify HTTP 200
3. Verify order status equals "PREPARING"
**Expected Result:** Order moves to PREPARING  
**Status:** Not Run

---

## TC-REST-005: PREPARING to READY_FOR_PICKUP Triggers Rider Assignment
**User Story:** US-027 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** A PREPARING order exists and carlos@rider.com is available  
**Steps:**
1. Ensure rider is set available: PATCH /api/rider/profile/availability { isAvailable: true }
2. PATCH /api/restaurant/orders/{preparingOrderId}/status with { status: "READY_FOR_PICKUP" }
3. Verify HTTP 200 and status equals "READY_FOR_PICKUP"
4. Check delivery assignments for the order — verify a rider is assigned
**Expected Result:** Status updated and rider automatically assigned  
**Status:** Not Run

---

## TC-REST-006: Auto Rider Assignment Picks First Available Rider
**User Story:** US-027 | **Priority:** High | **Type:** Positive  
**Preconditions:** An order moves to READY_FOR_PICKUP, a rider is available  
**Steps:**
1. Confirm rider isAvailable=true
2. Trigger READY_FOR_PICKUP transition
3. Verify a DeliveryAssignment record is created linking the order to the rider
4. Verify rider.isAvailable is set to false after assignment
**Expected Result:** First available rider is auto-assigned; their availability turns off  
**Status:** Not Run

---

## TC-REST-007: Category CRUD Operations
**User Story:** US-024 | **Priority:** High | **Type:** Positive  
**Preconditions:** owner@burgerpalace.com logged in, restaurantId known  
**Steps:**
1. POST /api/restaurants/{id}/categories with { name: "Test Category", sortOrder: 99 }
2. Verify HTTP 201 and new category id returned
3. PATCH /api/restaurants/{id}/categories/{catId} with { name: "Updated Category" }
4. Verify HTTP 200 and name updated
5. DELETE /api/restaurants/{id}/categories/{catId}
6. Verify HTTP 200 and category removed
**Expected Result:** Full category CRUD lifecycle works  
**Status:** Not Run

---

## TC-REST-008: Toggle Food Item Availability
**User Story:** US-025 | **Priority:** High | **Type:** Positive  
**Preconditions:** A food item exists with isAvailable=true  
**Steps:**
1. PATCH /api/restaurants/{restaurantId}/items/{itemId}/availability with { isAvailable: false }
2. Verify HTTP 200 and isAvailable=false
3. GET /api/restaurants/{restaurantId}/menu — verify item not in results
4. PATCH back to isAvailable=true
5. Verify item reappears in menu
**Expected Result:** Availability toggle immediately affects customer menu  
**Status:** Not Run

---

## TC-REST-009: Restaurant Ownership Enforcement
**User Story:** US-023 | **Priority:** Critical | **Type:** Negative  
**Preconditions:** owner@sushigarden.com (different restaurant) is logged in  
**Steps:**
1. Login as owner@sushigarden.com
2. PATCH /api/restaurant/orders/{burgerPalaceOrderId}/status with any status
3. Verify HTTP 403 or 404 (not the owner)
**Expected Result:** Cross-restaurant order management blocked  
**Status:** Not Run

---

## TC-REST-010: View Pending Orders
**User Story:** US-026 | **Priority:** High | **Type:** Positive  
**Preconditions:** owner@burgerpalace.com logged in  
**Steps:**
1. GET /api/restaurant/orders?status=PENDING
2. Verify HTTP 200
3. Verify response.data.data is an array
4. Each order in array has status="PENDING" if any exist
**Expected Result:** Restaurant admin can list pending orders  
**Status:** Not Run

---

## RIDER Test Cases (TC-RIDER-001 to TC-RIDER-007)

## TC-RIDER-001: Toggle Rider Availability
**User Story:** US-028 | **Priority:** High | **Type:** Positive  
**Preconditions:** carlos@rider.com logged in  
**Steps:**
1. PATCH /api/rider/profile/availability with { isAvailable: false }
2. Verify HTTP 200 and response.data.isAvailable equals false
3. PATCH /api/rider/profile/availability with { isAvailable: true }
4. Verify HTTP 200 and response.data.isAvailable equals true
**Expected Result:** Availability toggles correctly both ways  
**Status:** Not Run

---

## TC-RIDER-002: Accept Delivery Assignment
**User Story:** US-029 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** A DeliveryAssignment exists for the rider  
**Steps:**
1. GET /api/rider/assignments to find an assignment
2. PATCH /api/rider/assignments/{assignmentId}/status with { status: "ACCEPTED" }
3. Verify HTTP 200
**Expected Result:** Assignment accepted by rider  
**Status:** Not Run

---

## TC-RIDER-003: Rider Rejects Assignment — Reassignment Occurs
**User Story:** US-029 | **Priority:** Medium | **Type:** Positive  
**Preconditions:** An assignment exists and another available rider is online  
**Steps:**
1. PATCH /api/rider/assignments/{assignmentId}/status with { status: "REJECTED" }
2. Verify HTTP 200
3. Verify a new assignment is created for another available rider (or order status returns to READY_FOR_PICKUP)
**Expected Result:** Rejected assignment triggers reassignment or status rollback  
**Status:** Not Run

---

## TC-RIDER-004: Confirm Pickup — Order Transitions to PICKED_UP
**User Story:** US-029 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** An ACCEPTED assignment exists  
**Steps:**
1. PATCH /api/rider/assignments/{assignmentId}/status with { status: "PICKED_UP" }
2. Verify HTTP 200
3. Verify order status changes to "PICKED_UP"
**Expected Result:** Assignment pickup confirmation updates order status  
**Status:** Not Run

---

## TC-RIDER-005: Confirm Delivery — COD Marked PAID
**User Story:** US-029 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** A PICKED_UP assignment with CASH payment order exists  
**Steps:**
1. PATCH /api/rider/assignments/{assignmentId}/status with { status: "DELIVERED" }
2. Verify HTTP 200
3. Verify order status changes to "DELIVERED"
4. Verify payment.status changes to "PAID"
**Expected Result:** Delivery confirmed, COD payment marked PAID  
**Status:** Not Run

---

## TC-RIDER-006: Rider Availability Restored After Delivery
**User Story:** US-028 | **Priority:** High | **Type:** Positive  
**Preconditions:** Rider completes a delivery (assignment status = DELIVERED)  
**Steps:**
1. Confirm delivery by updating assignment status to DELIVERED
2. GET /api/rider/profile
3. Verify rider.isAvailable equals true
**Expected Result:** Rider automatically set to available after delivery  
**Status:** Not Run

---

## TC-RIDER-007: List Rider Assignments
**User Story:** US-029 | **Priority:** Medium | **Type:** Positive  
**Preconditions:** carlos@rider.com is logged in  
**Steps:**
1. GET /api/rider/assignments
2. Verify HTTP 200
3. Verify response.data is an array
4. Each item in array is a DeliveryAssignment record
**Expected Result:** Assignment list returned for authenticated rider  
**Status:** Not Run

---

## ADMIN Test Cases (TC-ADMIN-001 to TC-ADMIN-010)

## TC-ADMIN-001: List All Users
**User Story:** US-030 | **Priority:** High | **Type:** Positive  
**Preconditions:** admin@foodapp.com logged in, 13+ users seeded  
**Steps:**
1. GET /api/admin/users with admin token
2. Verify HTTP 200
3. Verify response.data.pagination.total >= 13
**Expected Result:** Complete user list returned to admin  
**Status:** Not Run

---

## TC-ADMIN-002: Filter Users by Role
**User Story:** US-030 | **Priority:** High | **Type:** Positive  
**Preconditions:** admin@foodapp.com logged in  
**Steps:**
1. GET /api/admin/users?role=CUSTOMER
2. Verify HTTP 200
3. For each user in response.data.data, verify role equals "CUSTOMER"
**Expected Result:** Role filter returns only users of that role  
**Status:** Not Run

---

## TC-ADMIN-003: Toggle User Active Status
**User Story:** US-030 | **Priority:** High | **Type:** Positive  
**Preconditions:** A CUSTOMER user exists with isActive=true  
**Steps:**
1. PATCH /api/admin/users/{userId}/status with { isActive: false }
2. Verify HTTP 200 and isActive=false
3. Attempt login with that user's credentials
4. Verify HTTP 403 with ACCOUNT_DISABLED
5. PATCH back to isActive=true to restore
**Expected Result:** Disabled user cannot log in until re-enabled  
**Status:** Not Run

---

## TC-ADMIN-004: Approve Restaurant
**User Story:** US-030 | **Priority:** Critical | **Type:** Positive  
**Preconditions:** An unapproved restaurant exists (or simulate by creating one)  
**Steps:**
1. PATCH /api/admin/restaurants/{restaurantId}/approve
2. Verify HTTP 200
3. Verify response.data.isApproved equals true
4. GET /api/restaurants — verify restaurant now appears in public list
**Expected Result:** Approved restaurant becomes publicly visible  
**Status:** Not Run

---

## TC-ADMIN-005: Suspend Restaurant
**User Story:** US-030 | **Priority:** High | **Type:** Positive  
**Preconditions:** An active restaurant exists  
**Steps:**
1. PATCH /api/admin/restaurants/{restaurantId}/suspend
2. Verify HTTP 200 and isActive=false
3. GET /api/restaurants — verify restaurant no longer appears
**Expected Result:** Suspended restaurant disappears from public listing  
**Status:** Not Run

---

## TC-ADMIN-006: Create Coupon
**User Story:** US-030 | **Priority:** High | **Type:** Positive  
**Preconditions:** admin@foodapp.com logged in  
**Steps:**
1. POST /api/admin/coupons with { code: "TESTQA50", type: "PERCENTAGE", value: 50, minOrderAmount: 10, maxUses: 10, isActive: true }
2. Verify HTTP 201 and new coupon ID returned
3. POST /api/coupons/validate with code="TESTQA50" and subtotal=20 (as a customer)
4. Verify discountAmount = 10.00
**Expected Result:** Admin-created coupon is immediately usable  
**Status:** Not Run

---

## TC-ADMIN-007: Deactivate Coupon
**User Story:** US-030 | **Priority:** Medium | **Type:** Positive  
**Preconditions:** An active coupon exists  
**Steps:**
1. PATCH /api/admin/coupons/{couponId}/deactivate
2. Verify HTTP 200 and isActive=false
3. POST /api/coupons/validate with the deactivated code
4. Verify HTTP 422
**Expected Result:** Deactivated coupon cannot be applied  
**Status:** Not Run

---

## TC-ADMIN-008: List Coupons
**User Story:** US-030 | **Priority:** Medium | **Type:** Positive  
**Preconditions:** 5 coupons seeded  
**Steps:**
1. GET /api/admin/coupons with admin token
2. Verify HTTP 200
3. Verify response.data.pagination.total >= 5
**Expected Result:** All coupons listed for admin  
**Status:** Not Run

---

## TC-ADMIN-009: Sales Report Returns Revenue Data
**User Story:** US-030 | **Priority:** High | **Type:** Positive  
**Preconditions:** At least one DELIVERED order exists (seeded)  
**Steps:**
1. GET /api/admin/reports/sales
2. Verify HTTP 200
3. Verify response.data.totalOrders is a number >= 1
4. Verify response.data.totalRevenue is a number > 0
**Expected Result:** Sales report returns valid totals  
**Status:** Not Run

---

## TC-ADMIN-010: RBAC — Customer Cannot Access Admin Routes
**User Story:** US-030 | **Priority:** Critical | **Type:** Negative  
**Preconditions:** customer1@test.com logged in  
**Steps:**
1. POST /api/auth/login for customer1@test.com to get token
2. GET /api/admin/users with customer's token
3. Verify HTTP 403 status code
**Expected Result:** RBAC blocks customer from admin endpoints  
**Status:** Not Run

---

## SECURITY Test Cases (TC-SEC-001 to TC-SEC-003)

## TC-SEC-001: Request Without Token Returns 401
**User Story:** US-002 | **Priority:** Critical | **Type:** Security  
**Preconditions:** None  
**Steps:**
1. GET /api/customers/profile with no Authorization header
2. Verify HTTP 401 status code
3. Verify error message does not expose internal stack trace or file paths
**Expected Result:** Unauthenticated request receives 401, no internal details leaked  
**Status:** Not Run

---

## TC-SEC-002: Customer Accessing Admin Route Returns 403
**User Story:** US-030 | **Priority:** Critical | **Type:** Security  
**Preconditions:** customer1@test.com logged in  
**Steps:**
1. Login as customer1@test.com and get token
2. GET /api/admin/users with customer token
3. Verify HTTP 403 status code
4. Verify no admin data is returned
**Expected Result:** Role-based access control enforces admin-only endpoint  
**Status:** Not Run

---

## TC-SEC-003: SQL Injection Attempt Returns Normal Results
**User Story:** US-007 | **Priority:** High | **Type:** Security  
**Preconditions:** Database is running with Prisma (parameterized queries)  
**Steps:**
1. GET /api/restaurants?search=' OR 1=1 --
2. Verify HTTP 200 status code (no 500 error)
3. Verify response contains normal restaurant data or empty array
4. Verify no database error message in response
**Expected Result:** SQL injection attempt handled safely via parameterized queries  
**Status:** Not Run
