---
inclusion: fileMatch
fileMatch: backend/src/**/*.js
---

# API Standards Steering

## URL Design

- Use lowercase, hyphen-separated path segments: `/api/food-items`, not `/api/foodItems`
- Use plural nouns for collections: `/api/orders`, `/api/restaurants`
- Use `:id` for single resource: `/api/orders/:id`
- Nest resources only one level deep: `/api/restaurants/:id/items`
- Action verbs only for non-CRUD operations: `/api/orders/:id/cancel`, `/api/orders/:id/accept`

## HTTP Method Conventions

| Operation | Method | Example |
|-----------|--------|---------|
| List collection | GET | `GET /api/restaurants` |
| Get single resource | GET | `GET /api/restaurants/:id` |
| Create resource | POST | `POST /api/restaurants` |
| Replace resource | PUT | `PUT /api/restaurants/:id` |
| Partial update | PATCH | `PATCH /api/restaurants/:id/availability` |
| Delete resource | DELETE | `DELETE /api/restaurants/:id` |
| Trigger action | POST | `POST /api/orders/:id/cancel` |

## Standard Response Envelope

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional human-readable message"
}
```

### Success List Response

```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable description",
    "details": [ ... ]
  }
}
```

## HTTP Status Codes

| Code | Use |
|------|-----|
| 200 | Successful GET, PUT, PATCH, DELETE |
| 201 | Successful POST (resource created) |
| 204 | Successful DELETE with no body |
| 400 | Bad request / validation error |
| 401 | Unauthenticated (no or invalid token) |
| 403 | Authenticated but not authorized (wrong role) |
| 404 | Resource not found |
| 409 | Conflict (e.g., email already exists) |
| 422 | Business rule violation (e.g., order below minimum) |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error |

## Pagination

All list endpoints MUST support pagination:

- Query params: `?page=1&pageSize=20`
- Defaults: `page=1`, `pageSize=20`
- Maximum pageSize: 100
- Response includes `pagination` object

## Filtering and Search

- Filtering: `?status=PENDING&restaurantId=5`
- Search (text): `?search=pizza`
- Sorting: `?sortBy=createdAt&sortOrder=desc`
- Date range: `?fromDate=2025-01-01&toDate=2025-01-31`

## Request Validation

Every endpoint that accepts a body MUST:

1. Define a Zod schema for the expected body
2. Apply the `validate(schema)` middleware before the controller
3. Return 400 with `VALIDATION_ERROR` and field-level details if validation fails

Example middleware usage in route:
```js
router.post('/register', validate(registerSchema), authController.register);
```

## Authentication Headers

Protected routes require:
```
Authorization: Bearer <access_token>
```

The `auth` middleware extracts and verifies the token, attaches `req.user` with:
```js
{
  id: number,
  email: string,
  role: 'CUSTOMER' | 'RESTAURANT_ADMIN' | 'RIDER' | 'SUPER_ADMIN'
}
```

## Versioning

API version prefix: `/api/` (no version in MVP; add `/api/v2/` only if breaking changes needed).

## Health Check Endpoint

```
GET /api/health
Response 200: { "status": "ok", "timestamp": "<ISO string>", "database": "connected" }
```

Must always be unauthenticated and return within 500ms.

## Error Code Catalogue

| Code | Meaning |
|------|---------|
| `VALIDATION_ERROR` | Request body failed Zod validation |
| `AUTHENTICATION_REQUIRED` | No token or expired token |
| `FORBIDDEN` | Token valid but insufficient role |
| `NOT_FOUND` | Resource with given ID does not exist |
| `EMAIL_EXISTS` | Registration email already in use |
| `INVALID_CREDENTIALS` | Login email/password mismatch |
| `ORDER_BELOW_MINIMUM` | Order subtotal below $10.00 |
| `COUPON_INVALID` | Coupon code not found, expired, or usage limit reached |
| `COUPON_MIN_NOT_MET` | Order does not meet coupon minimum order amount |
| `CANNOT_CANCEL` | Order status does not allow cancellation |
| `CART_RESTAURANT_MISMATCH` | Attempted to add item from different restaurant |
| `INSUFFICIENT_STOCK` | Food item stock is zero |
| `PAYMENT_FAILED` | Simulated card payment failed |
| `INTERNAL_ERROR` | Unexpected server error (details hidden from client) |
