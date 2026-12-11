# FoodDash API Specification

**Base URL:** `http://localhost:5000/api`  
**Auth:** Bearer token in `Authorization` header (`Authorization: Bearer <accessToken>`)  
**Response envelope:** `{ "success": true, "data": <payload> }` / `{ "success": false, "error": { "message": "..." } }`

---

## Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | None | Service and database liveness check |

**GET /health — 200 response**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "database": "connected",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | None | Create a new account |
| POST | `/auth/login` | None | Obtain access + refresh tokens |
| POST | `/auth/logout` | Bearer | Invalidate session |
| POST | `/auth/refresh` | None | Exchange refresh token for new access token |
| PUT | `/auth/password` | Bearer | Change password |

**POST /auth/register — body**
```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane@example.com",
  "password": "Secret@123",
  "phone": "0501234567",
  "role": "CUSTOMER"
}
```
`role` is optional; defaults to `CUSTOMER`. Accepted values: `CUSTOMER`, `RESTAURANT_ADMIN`, `RIDER`.

**POST /auth/login — body**
```json
{ "email": "jane@example.com", "password": "Secret@123" }
```
**POST /auth/login — 200 response**
```json
{
  "success": true,
  "data": {
    "accessToken": "<jwt>",
    "refreshToken": "<jwt>",
    "user": { "id": 1, "email": "jane@example.com", "role": "CUSTOMER", "firstName": "Jane", "lastName": "Doe" }
  }
}
```

**POST /auth/refresh — body**
```json
{ "refreshToken": "<jwt>" }
```

**PUT /auth/password — body**
```json
{ "currentPassword": "OldPass@1", "newPassword": "NewPass@1" }
```

---

## Customer Profile

All routes require `Bearer` token and `CUSTOMER` role (`/api/customers/*`).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/customers/profile` | Get own profile |
| PUT | `/customers/profile` | Update name / phone |
| GET | `/customers/addresses` | List saved addresses |
| POST | `/customers/addresses` | Add a new address |
| PUT | `/customers/addresses/:id` | Update an address |
| DELETE | `/customers/addresses/:id` | Delete an address |

**POST /customers/addresses — body**
```json
{
  "label": "Home",
  "street": "123 Main St",
  "city": "Dubai",
  "state": "Dubai",
  "zipCode": "00000",
  "isDefault": true
}
```

---

## Restaurants

Public endpoints require no auth. Restaurant-admin endpoints require `RESTAURANT_ADMIN` role.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/restaurants` | None | List active restaurants (supports `?search=`, `?cuisineType=`, `?page=`, `?pageSize=`) |
| GET | `/restaurants/:id` | None | Get restaurant detail |
| GET | `/restaurants/:id/menu` | None | Get full menu with categories and items |
| PUT | `/restaurants/:id` | RESTAURANT_ADMIN | Update restaurant profile |
| GET | `/restaurants/:id/categories` | RESTAURANT_ADMIN | List menu categories |
| POST | `/restaurants/:id/categories` | RESTAURANT_ADMIN | Create a category |
| PUT | `/restaurants/:id/categories/:catId` | RESTAURANT_ADMIN | Update a category |
| DELETE | `/restaurants/:id/categories/:catId` | RESTAURANT_ADMIN | Delete a category |
| POST | `/restaurants/:id/items` | RESTAURANT_ADMIN | Create a menu item |
| PUT | `/restaurants/:id/items/:itemId` | RESTAURANT_ADMIN | Update a menu item |
| DELETE | `/restaurants/:id/items/:itemId` | RESTAURANT_ADMIN | Delete a menu item |
| PATCH | `/restaurants/:id/items/:itemId/availability` | RESTAURANT_ADMIN | Toggle item availability |

**POST /restaurants/:id/items — body**
```json
{
  "name": "Cheeseburger",
  "description": "Classic beef patty",
  "price": 12.99,
  "categoryId": 3,
  "imageUrl": "https://cdn.example.com/burger.jpg",
  "stockQuantity": 50
}
```

**PATCH /restaurants/:id/items/:itemId/availability — body**
```json
{ "isAvailable": false }
```

---

## Cart

Requires `Bearer` + `CUSTOMER` role.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/cart` | Get current cart |
| POST | `/cart` | Add item to cart |
| PUT | `/cart/items/:id` | Update item quantity |
| DELETE | `/cart/items/:id` | Remove item from cart |
| DELETE | `/cart` | Clear entire cart |

**POST /cart — body**
```json
{ "foodItemId": 7, "quantity": 2 }
```

**PUT /cart/items/:id — body**
```json
{ "quantity": 3 }
```

---

## Coupons

Requires `Bearer` + `CUSTOMER` role.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/coupons/validate` | Validate a coupon code against a subtotal |

**POST /coupons/validate — body**
```json
{ "code": "SAVE10", "subtotal": 25.00 }
```
**Response**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "discountAmount": 2.50,
    "coupon": { "id": 1, "code": "SAVE10", "discountType": "PERCENTAGE", "discountValue": 10 }
  }
}
```

---

## Orders

Requires `Bearer`. Creating / listing orders also requires `CUSTOMER` role.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/orders` | CUSTOMER | Place a new order from cart |
| GET | `/orders` | CUSTOMER | List own orders (paginated; `?page=`) |
| GET | `/orders/:id` | CUSTOMER | Get order detail with status timeline |
| POST | `/orders/:id/cancel` | CUSTOMER | Cancel an order (only before restaurant accepts) |
| POST | `/orders/:id/review` | CUSTOMER | Submit a rating and review |

**POST /orders — body**
```json
{
  "deliveryAddressId": 2,
  "paymentMethod": "CASH",
  "couponCode": "SAVE10",
  "notes": "Extra napkins please"
}
```
`couponCode` and `notes` are optional. `paymentMethod` is `CASH` or `CARD`.

**POST /orders/:id/review — body**
```json
{ "rating": 5, "comment": "Arrived hot and on time." }
```

---

## Restaurant Admin Orders

Requires `Bearer` + `RESTAURANT_ADMIN` role (`/api/restaurant/*`).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/restaurant/orders` | List incoming orders (supports `?status=`, `?page=`) |
| POST | `/restaurant/orders/:id/accept` | Accept an order |
| POST | `/restaurant/orders/:id/reject` | Reject an order |
| POST | `/restaurant/orders/:id/status` | Advance order status |

**POST /restaurant/orders/:id/status — body**
```json
{ "status": "PREPARING" }
```
Valid status values: `PREPARING`, `READY_FOR_PICKUP`.

---

## Rider

Requires `Bearer` + `RIDER` role (`/api/rider/*`).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/rider/profile` | Get rider profile and stats |
| PATCH | `/rider/profile/availability` | Toggle online / offline |
| GET | `/rider/assignments` | List assignments (supports `?status=`) |
| POST | `/rider/assignments/:id/accept` | Accept a delivery assignment |
| POST | `/rider/assignments/:id/reject` | Reject a delivery assignment |
| POST | `/rider/assignments/:id/pickup` | Confirm order picked up from restaurant |
| POST | `/rider/assignments/:id/delivered` | Confirm order delivered to customer |

**PATCH /rider/profile/availability — body**
```json
{ "isAvailable": true }
```

---

## Admin

Requires `Bearer` + `SUPER_ADMIN` role (`/api/admin/*`).

### Users

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/users` | List all users (supports `?role=`, `?page=`) |
| PATCH | `/admin/users/:id` | Activate / deactivate a user |

**PATCH /admin/users/:id — body**
```json
{ "isActive": false }
```

### Restaurants

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/restaurants` | List all restaurants |
| PATCH | `/admin/restaurants/:id/approve` | Approve a restaurant |
| PATCH | `/admin/restaurants/:id/suspend` | Suspend a restaurant |

### Coupons

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/coupons` | List all coupons |
| POST | `/admin/coupons` | Create a coupon |
| PUT | `/admin/coupons/:id` | Update a coupon |
| PATCH | `/admin/coupons/:id/deactivate` | Deactivate a coupon |

**POST /admin/coupons — body**
```json
{
  "code": "WELCOME20",
  "discountType": "PERCENTAGE",
  "discountValue": 20,
  "minOrderAmount": 15.00,
  "maxUsage": 100,
  "expiresAt": "2025-12-31T23:59:59Z"
}
```

### Orders

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/orders` | List all orders across all restaurants |

### Settings

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/settings` | Get platform settings |
| PUT | `/admin/settings/:key` | Update a setting by key |

**PUT /admin/settings/:key — body**
```json
{ "value": "2.99" }
```

### Reports

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/reports/sales` | Sales summary (supports `?from=`, `?to=`, `?restaurantId=`) |
| GET | `/admin/reports/popular-items` | Top-ordered food items |

---

## Error Responses

| HTTP Status | Meaning |
|-------------|---------|
| 400 | Validation error — check the `error.message` field |
| 401 | Missing or invalid Bearer token |
| 403 | Role does not have permission for this endpoint |
| 404 | Resource not found |
| 409 | Conflict (e.g. email already registered) |
| 429 | Rate limit exceeded (200 req / 15 min per IP) |
| 500 | Unexpected server error |
| 503 | Database unavailable (health endpoint only) |
