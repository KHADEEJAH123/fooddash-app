---
inclusion: auto
---

# Security Steering

## Security Principles

The Food Delivery Application handles personal data (names, addresses, phone numbers) and financial transactions (payment method, order amounts). These rules are non-negotiable.

---

## Authentication Security

### JWT Tokens

- Access tokens expire in **15 minutes** (`JWT_ACCESS_EXPIRES_IN=15m`)
- Refresh tokens expire in **7 days** (`JWT_REFRESH_EXPIRES_IN=7d`)
- Both secrets stored in env vars only; never in code
- Algorithm: HS256
- Payload: `{ id, email, role, iat, exp }` — nothing sensitive
- Tokens never logged in any log statement
- Refresh endpoint: `POST /api/auth/refresh` — validates refresh token, issues new access token

### Password Storage

- Always hash with bcrypt, salt rounds = 12
- Never store plaintext passwords
- Never return `passwordHash` in any API response
- Use `bcryptjs.compare` for verification; never compare with `===`

### Login Security

- Return generic error `"Invalid email or password"` for both wrong email and wrong password (prevent user enumeration at login)
- Apply stricter rate limiting to auth endpoints: 10 requests per 15 minutes per IP
- Lock account after 10 consecutive failed login attempts (record in `User.failedLoginAttempts`)

---

## Authorization Security

### Middleware Chain

Every protected route MUST apply middleware in this order:
1. `auth` — verify JWT, attach `req.user`
2. `requireRole(...roles)` — check role is authorized

### Role Permission Matrix

| Endpoint Group | CUSTOMER | RESTAURANT_ADMIN | RIDER | SUPER_ADMIN |
|---------------|----------|-----------------|-------|-------------|
| `POST /api/auth/*` | ✓ | ✓ | ✓ | ✓ |
| `GET /api/restaurants` (public) | ✓ | ✓ | ✓ | ✓ |
| `GET/PUT /api/customers/profile` | ✓ | — | — | ✓ |
| `GET/POST /api/customers/addresses` | ✓ | — | — | ✓ |
| `GET/POST/PUT/DELETE /api/cart` | ✓ | — | — | — |
| `POST /api/coupons/validate` | ✓ | — | — | — |
| `POST/GET /api/orders` | ✓ | — | — | ✓ |
| `POST /api/orders/:id/cancel` | ✓ | — | — | ✓ |
| `POST /api/orders/:id/review` | ✓ | — | — | — |
| `GET/PUT /api/restaurants/:id` (write) | — | ✓ | — | ✓ |
| `/api/restaurants/:id/categories/*` | — | ✓ | — | ✓ |
| `/api/restaurants/:id/items/*` | — | ✓ | — | ✓ |
| `GET /api/restaurant/orders` | — | ✓ | — | ✓ |
| `/api/restaurant/orders/:id/accept` | — | ✓ | — | — |
| `/api/restaurant/orders/:id/reject` | — | ✓ | — | — |
| `/api/restaurant/orders/:id/status` | — | ✓ | — | — |
| `/api/rider/assignments` | — | — | ✓ | ✓ |
| `/api/rider/assignments/:id/*` | — | — | ✓ | — |
| `/api/admin/*` | — | — | — | ✓ |

### Resource Ownership

- Customers may only read/modify their own profile, addresses, cart, and orders
- Restaurant Admins may only manage their own restaurant (validate `restaurant.ownerId === req.user.id`)
- Riders may only update their own assignments
- Super Admin has unrestricted access

---

## Input Validation

- All request bodies validated with Zod schema before reaching controller
- Path parameters (`req.params.id`) validated as positive integers before DB query
- Query parameters sanitized; unknown params ignored
- Maximum string lengths enforced at Zod level and DB level
- No HTML or script injection: strip or reject HTML in user-provided text fields
- Email normalized to lowercase before storage and lookup

---

## Transport Security

- In production: HTTPS only; redirect HTTP to HTTPS
- In development: HTTP allowed on localhost only
- Helmet sets: `X-Content-Type-Options`, `X-Frame-Options: DENY`, `X-XSS-Protection`, `Content-Security-Policy`
- CORS: allow only `FRONTEND_URL` from env; expose no credentials in wildcard CORS

---

## Data Privacy

- Phone numbers, delivery addresses: accessible only to their owner and Super Admin
- Payment data: store only method and status; never store raw card numbers
- Order items include price snapshot at time of order; original food item price may change later
- Review author identity visible to restaurant admin and super admin; not to other customers

---

## Dependency Security

- Run `npm audit` before each release; fix High and Critical vulnerabilities
- Pin major versions in `package.json`; allow patch updates
- Never install packages from unknown registries
- Review `package-lock.json` changes in PRs

---

## Secrets Management

| Secret | Storage | Never |
|--------|---------|-------|
| `JWT_SECRET` | `.env` | Hardcode, log, return in API |
| `JWT_REFRESH_SECRET` | `.env` | Hardcode, log, return in API |
| `DATABASE_URL` | `.env` | Hardcode, log |
| bcrypt hashes | Database only | Log, return in API response |

---

## Security Review Triggers

A security review (via the `security-reviewer` agent) is REQUIRED before merging any change that:

- Modifies `middleware/auth.js` or `middleware/rbac.js`
- Changes the Prisma schema's `User` model
- Adds new endpoints to `auth.routes.js`
- Changes JWT configuration
- Modifies CORS or rate-limit configuration
- Introduces any new library that handles authentication, cryptography, or HTTP requests
