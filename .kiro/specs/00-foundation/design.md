# Design Document

## Overview

The Food Delivery Application is a three-tier web application. The React + Vite single-page application communicates exclusively with the Express REST API. The API owns all business logic and persists data to PostgreSQL through Prisma ORM. JWT access tokens (15 min) authenticate every protected request; a refresh token (7 days) renews the session transparently.

The design serves all four roles — Customer, Restaurant Admin, Rider, Super Admin — through role-partitioned API route groups. Business rules (10% tax, $2.99 delivery fee, $30.00 free delivery threshold, $10.00 minimum order) are implemented once in `src/utils/pricing.js` and referenced from the Order service.

---

## Architecture

```mermaid
graph TD
    subgraph Browser
        FE[React + Vite :3000]
    end

    subgraph Backend
        API[Express API :5000]
        AUTH_MW[JWT Auth Middleware]
        RBAC_MW[RBAC Middleware]
        VAL_MW[Zod Validation Middleware]
        ERR_MW[Global Error Handler]
    end

    subgraph Services
        AUTH_SVC[AuthService]
        CUST_SVC[CustomerService]
        REST_SVC[RestaurantService]
        CART_SVC[CartService]
        ORDER_SVC[OrderService]
        PAY_SVC[PaymentService]
        COUP_SVC[CouponService]
        RIDER_SVC[RiderService]
        ADMIN_SVC[AdminService]
    end

    subgraph Database
        PG[(PostgreSQL :5432)]
        PRISMA[Prisma ORM]
    end

    FE -->|HTTP/JSON + Bearer token| API
    API --> AUTH_MW
    AUTH_MW --> RBAC_MW
    RBAC_MW --> VAL_MW
    VAL_MW --> Services
    Services --> PRISMA
    PRISMA --> PG
    API --> ERR_MW
```

### Request Lifecycle

1. HTTP request arrives at Express
2. Helmet and CORS middleware set response headers
3. Rate limiter checks request rate per IP
4. JSON body parser parses request body
5. Route matches; `auth` middleware verifies JWT and attaches `req.user`
6. `requireRole` middleware checks `req.user.role` against allowed roles
7. `validate(schema)` middleware runs Zod validation on `req.body`
8. Controller calls the appropriate service method
9. Service executes business logic via Prisma
10. Controller formats response using the standard envelope
11. If any step throws, the global error handler formats the error response

---

## Components and Interfaces

### Express App (`backend/src/app.js`)

```
app.use(helmet())
app.use(cors({ origin: process.env.FRONTEND_URL }))
app.use(rateLimit({ windowMs: 15min, max: 100 }))
app.use(express.json())
app.use('/api/health', healthRouter)
app.use('/api/auth', authRouter)
app.use('/api/customers', auth, requireRole('CUSTOMER'), customerRouter)
app.use('/api/restaurants', restaurantRouter)         // mixed public/protected
app.use('/api/cart', auth, requireRole('CUSTOMER'), cartRouter)
app.use('/api/coupons', auth, requireRole('CUSTOMER'), couponRouter)
app.use('/api/orders', auth, orderRouter)             // mixed roles
app.use('/api/rider', auth, requireRole('RIDER'), riderRouter)
app.use('/api/restaurant', auth, requireRole('RESTAURANT_ADMIN'), restaurantAdminRouter)
app.use('/api/admin', auth, requireRole('SUPER_ADMIN'), adminRouter)
app.use(errorHandler)
```

### Auth Middleware (`backend/src/middleware/auth.js`)

```js
// Extracts Bearer token, verifies with JWT_SECRET, attaches req.user = { id, email, role }
// Throws AppError(401, 'AUTHENTICATION_REQUIRED') if token missing or invalid
```

### RBAC Middleware (`backend/src/middleware/rbac.js`)

```js
// requireRole(...roles) → returns middleware that checks req.user.role
// Throws AppError(403, 'FORBIDDEN') if role not in allowed list
```

### Validation Middleware (`backend/src/middleware/validate.js`)

```js
// validate(schema) → returns middleware that runs schema.safeParse(req.body)
// Returns 400 with VALIDATION_ERROR and field details if parsing fails
```

### AppError (`backend/src/utils/errors.js`)

```js
class AppError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
```

### Pricing Utility (`backend/src/utils/pricing.js`)

```js
const TAX_RATE = 0.10;          // from env or constant
const DELIVERY_FEE = 2.99;      // from env or constant
const FREE_DELIVERY_THRESHOLD = 30.00;
const MIN_ORDER_AMOUNT = 10.00;

function calculateDiscount(coupon, subtotal) { ... }
function calculateOrderTotals(subtotal, discountAmount) {
  const taxableBase = subtotal - discountAmount;
  const taxAmount = round2(taxableBase * TAX_RATE);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0.00 : DELIVERY_FEE;
  const totalAmount = round2(subtotal - discountAmount + taxAmount + deliveryFee);
  return { taxAmount, deliveryFee, totalAmount };
}
```

---

## Data Models

### Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  CUSTOMER
  RESTAURANT_ADMIN
  RIDER
  SUPER_ADMIN
}

enum OrderStatus {
  PENDING
  ACCEPTED
  REJECTED
  PREPARING
  READY_FOR_PICKUP
  PICKED_UP
  DELIVERED
  CANCELLED
}

enum PaymentMethod {
  CASH
  CARD
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
}

enum CouponType {
  PERCENTAGE
  FIXED
}

model User {
  id                       Int                    @id @default(autoincrement())
  email                    String                 @unique
  passwordHash             String
  firstName                String
  lastName                 String
  phone                    String
  role                     Role                   @default(CUSTOMER)
  isActive                 Boolean                @default(true)
  createdAt                DateTime               @default(now())
  updatedAt                DateTime               @updatedAt
  customerProfile          CustomerProfile?
  restaurantAdminProfile   RestaurantAdminProfile?
  riderProfile             RiderProfile?
  orders                   Order[]                @relation("CustomerOrders")
  reviews                  Review[]
  couponUsages             CouponUsage[]
}

model CustomerProfile {
  id               Int              @id @default(autoincrement())
  userId           Int              @unique
  user             User             @relation(fields: [userId], references: [id])
  defaultAddressId Int?
  addresses        DeliveryAddress[]
  cart             Cart?
}

model RestaurantAdminProfile {
  id           Int        @id @default(autoincrement())
  userId       Int        @unique
  user         User       @relation(fields: [userId], references: [id])
  restaurantId Int        @unique
  restaurant   Restaurant @relation(fields: [restaurantId], references: [id])
}

model RiderProfile {
  id                  Int                  @id @default(autoincrement())
  userId              Int                  @unique
  user                User                 @relation(fields: [userId], references: [id])
  vehicleType         String
  licenseNumber       String
  isAvailable         Boolean              @default(true)
  rating              Float                @default(0.0)
  deliveryAssignments DeliveryAssignment[]
}

model Restaurant {
  id                     Int                     @id @default(autoincrement())
  name                   String
  description            String?
  cuisineType            String
  imageUrl               String?
  address                String
  city                   String
  phone                  String
  email                  String?
  isActive               Boolean                 @default(true)
  isApproved             Boolean                 @default(false)
  openingTime            String
  closingTime            String
  minOrderAmount         Decimal                 @default(10.00) @db.Decimal(10, 2)
  ownerId                Int
  createdAt              DateTime                @default(now())
  updatedAt              DateTime                @updatedAt
  adminProfile           RestaurantAdminProfile?
  categories             FoodCategory[]
  items                  FoodItem[]
  orders                 Order[]
  reviews                Review[]
}

model FoodCategory {
  id           Int        @id @default(autoincrement())
  name         String
  description  String?
  restaurantId Int
  restaurant   Restaurant @relation(fields: [restaurantId], references: [id])
  sortOrder    Int        @default(0)
  isActive     Boolean    @default(true)
  items        FoodItem[]
}

model FoodItem {
  id           Int          @id @default(autoincrement())
  name         String
  description  String?
  price        Decimal      @db.Decimal(10, 2)
  imageUrl     String?
  isAvailable  Boolean      @default(true)
  stockQuantity Int?
  categoryId   Int
  category     FoodCategory @relation(fields: [categoryId], references: [id])
  restaurantId Int
  restaurant   Restaurant   @relation(fields: [restaurantId], references: [id])
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt
  cartItems    CartItem[]
  orderItems   OrderItem[]
}

model DeliveryAddress {
  id                Int             @id @default(autoincrement())
  customerId        Int
  customerProfile   CustomerProfile @relation(fields: [customerId], references: [id])
  label             String
  street            String
  city              String
  state             String
  zipCode           String
  isDefault         Boolean         @default(false)
  orders            Order[]
}

model Cart {
  id               Int             @id @default(autoincrement())
  customerId       Int             @unique
  customerProfile  CustomerProfile @relation(fields: [customerId], references: [id])
  restaurantId     Int?
  createdAt        DateTime        @default(now())
  updatedAt        DateTime        @updatedAt
  items            CartItem[]
}

model CartItem {
  id         Int      @id @default(autoincrement())
  cartId     Int
  cart       Cart     @relation(fields: [cartId], references: [id])
  foodItemId Int
  foodItem   FoodItem @relation(fields: [foodItemId], references: [id])
  quantity   Int
  unitPrice  Decimal  @db.Decimal(10, 2)
}

model Order {
  id                Int                @id @default(autoincrement())
  customerId        Int
  customer          User               @relation("CustomerOrders", fields: [customerId], references: [id])
  restaurantId      Int
  restaurant        Restaurant         @relation(fields: [restaurantId], references: [id])
  riderId           Int?
  status            OrderStatus        @default(PENDING)
  deliveryAddressId Int
  deliveryAddress   DeliveryAddress    @relation(fields: [deliveryAddressId], references: [id])
  subtotal          Decimal            @db.Decimal(10, 2)
  deliveryFee       Decimal            @default(2.99) @db.Decimal(10, 2)
  taxAmount         Decimal            @db.Decimal(10, 2)
  discountAmount    Decimal            @default(0.00) @db.Decimal(10, 2)
  totalAmount       Decimal            @db.Decimal(10, 2)
  paymentMethod     PaymentMethod
  paymentStatus     PaymentStatus      @default(PENDING)
  couponId          Int?
  coupon            Coupon?            @relation(fields: [couponId], references: [id])
  notes             String?
  createdAt         DateTime           @default(now())
  updatedAt         DateTime           @updatedAt
  items             OrderItem[]
  payment           Payment?
  deliveryAssignment DeliveryAssignment?
  review            Review?
  couponUsage       CouponUsage?
}

model OrderItem {
  id         Int      @id @default(autoincrement())
  orderId    Int
  order      Order    @relation(fields: [orderId], references: [id])
  foodItemId Int
  foodItem   FoodItem @relation(fields: [foodItemId], references: [id])
  name       String
  price      Decimal  @db.Decimal(10, 2)
  quantity   Int
}

model Payment {
  id             Int           @id @default(autoincrement())
  orderId        Int           @unique
  order          Order         @relation(fields: [orderId], references: [id])
  amount         Decimal       @db.Decimal(10, 2)
  method         PaymentMethod
  status         PaymentStatus
  transactionRef String?
  createdAt      DateTime      @default(now())
}

model DeliveryAssignment {
  id           Int          @id @default(autoincrement())
  orderId      Int          @unique
  order        Order        @relation(fields: [orderId], references: [id])
  riderId      Int
  riderProfile RiderProfile @relation(fields: [riderId], references: [id])
  assignedAt   DateTime     @default(now())
  acceptedAt   DateTime?
  pickedUpAt   DateTime?
  deliveredAt  DateTime?
  status       String       @default("ASSIGNED")
}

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

model CouponUsage {
  id         Int      @id @default(autoincrement())
  couponId   Int
  coupon     Coupon   @relation(fields: [couponId], references: [id])
  customerId Int
  customer   User     @relation(fields: [customerId], references: [id])
  orderId    Int      @unique
  order      Order    @relation(fields: [orderId], references: [id])
  usedAt     DateTime @default(now())
}

model Review {
  id           Int        @id @default(autoincrement())
  customerId   Int
  customer     User       @relation(fields: [customerId], references: [id])
  restaurantId Int
  restaurant   Restaurant @relation(fields: [restaurantId], references: [id])
  orderId      Int        @unique
  order        Order      @relation(fields: [orderId], references: [id])
  rating       Int
  comment      String?
  createdAt    DateTime   @default(now())
}

model TaxConfiguration {
  id        Int      @id @default(autoincrement())
  rate      Decimal  @default(0.10) @db.Decimal(5, 4)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
}

model PlatformSetting {
  id        Int      @id @default(autoincrement())
  key       String   @unique
  value     String
  updatedAt DateTime @updatedAt
}
```

---

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o| CustomerProfile : "has"
    User ||--o| RestaurantAdminProfile : "has"
    User ||--o| RiderProfile : "has"
    User ||--o{ Order : "places"
    User ||--o{ Review : "writes"
    User ||--o{ CouponUsage : "uses"

    CustomerProfile ||--o{ DeliveryAddress : "has"
    CustomerProfile ||--o| Cart : "has"

    RestaurantAdminProfile ||--|| Restaurant : "manages"

    Restaurant ||--o{ FoodCategory : "has"
    Restaurant ||--o{ FoodItem : "has"
    Restaurant ||--o{ Order : "receives"
    Restaurant ||--o{ Review : "receives"

    FoodCategory ||--o{ FoodItem : "contains"

    FoodItem ||--o{ CartItem : "in"
    FoodItem ||--o{ OrderItem : "in"

    Cart ||--o{ CartItem : "has"

    Order ||--o{ OrderItem : "contains"
    Order ||--o| Payment : "has"
    Order ||--o| DeliveryAssignment : "has"
    Order ||--o| Review : "has"
    Order ||--o| CouponUsage : "has"
    Order }o--|| DeliveryAddress : "delivers to"

    RiderProfile ||--o{ DeliveryAssignment : "fulfills"

    Coupon ||--o{ Order : "applied to"
    Coupon ||--o{ CouponUsage : "tracked by"
```

---

## API Endpoints

### Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | None | Returns `{status:"ok", timestamp, database:"connected"}` |

### Authentication

| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| POST | `/api/auth/register` | None | `{firstName, lastName, email, password, phone, role?}` | `{user, accessToken, refreshToken}` |
| POST | `/api/auth/login` | None | `{email, password}` | `{user, accessToken, refreshToken}` |
| POST | `/api/auth/logout` | Bearer | — | `{message}` |
| POST | `/api/auth/refresh` | None | `{refreshToken}` | `{accessToken}` |
| PUT | `/api/auth/password` | Bearer | `{currentPassword, newPassword}` | `{message}` |

### Customer Profile

| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| GET | `/api/customers/profile` | CUSTOMER | — | `{user, defaultAddress}` |
| PUT | `/api/customers/profile` | CUSTOMER | `{firstName?, lastName?, phone?}` | `{user}` |
| GET | `/api/customers/addresses` | CUSTOMER | — | `[DeliveryAddress]` |
| POST | `/api/customers/addresses` | CUSTOMER | `{label, street, city, state, zipCode, isDefault?}` | `{address}` |
| PUT | `/api/customers/addresses/:id` | CUSTOMER | `{label?, street?, city?, state?, zipCode?, isDefault?}` | `{address}` |
| DELETE | `/api/customers/addresses/:id` | CUSTOMER | — | `{message}` |

### Restaurants (Public + Admin)

| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| GET | `/api/restaurants` | None | Query: `?search&cuisineType&page&pageSize` | `{data: [Restaurant], pagination}` |
| GET | `/api/restaurants/:id` | None | — | `{restaurant}` |
| GET | `/api/restaurants/:id/menu` | None | — | `{categories: [{...items}]}` |
| PUT | `/api/restaurants/:id` | RESTAURANT_ADMIN | `{name?, description?, cuisineType?, phone?, email?, address?, openingTime?, closingTime?, imageUrl?}` | `{restaurant}` |
| GET | `/api/restaurants/:id/categories` | RESTAURANT_ADMIN | — | `[FoodCategory]` |
| POST | `/api/restaurants/:id/categories` | RESTAURANT_ADMIN | `{name, description?, sortOrder?}` | `{category}` |
| PUT | `/api/restaurants/:id/categories/:catId` | RESTAURANT_ADMIN | `{name?, description?, sortOrder?, isActive?}` | `{category}` |
| DELETE | `/api/restaurants/:id/categories/:catId` | RESTAURANT_ADMIN | — | `{message}` |
| POST | `/api/restaurants/:id/items` | RESTAURANT_ADMIN | `{name, description?, price, categoryId, imageUrl?, stockQuantity?}` | `{item}` |
| PUT | `/api/restaurants/:id/items/:itemId` | RESTAURANT_ADMIN | `{name?, description?, price?, categoryId?, imageUrl?}` | `{item}` |
| DELETE | `/api/restaurants/:id/items/:itemId` | RESTAURANT_ADMIN | — | `{message}` |
| PATCH | `/api/restaurants/:id/items/:itemId/availability` | RESTAURANT_ADMIN | `{isAvailable}` | `{item}` |

### Cart

| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| GET | `/api/cart` | CUSTOMER | — | `{cart, items, subtotal, itemCount}` |
| POST | `/api/cart` | CUSTOMER | `{foodItemId, quantity}` | `{cart, items, subtotal, itemCount}` |
| PUT | `/api/cart/items/:itemId` | CUSTOMER | `{quantity}` | `{cart, items, subtotal, itemCount}` |
| DELETE | `/api/cart/items/:itemId` | CUSTOMER | — | `{cart, items, subtotal, itemCount}` |
| DELETE | `/api/cart` | CUSTOMER | — | `{message}` |

### Coupons

| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| POST | `/api/coupons/validate` | CUSTOMER | `{code, subtotal}` | `{coupon, discountAmount}` |

### Orders

| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| POST | `/api/orders` | CUSTOMER | `{deliveryAddressId, paymentMethod, couponCode?, notes?}` | `{order}` |
| GET | `/api/orders` | CUSTOMER | Query: `?page&pageSize` | `{data: [Order], pagination}` |
| GET | `/api/orders/:id` | CUSTOMER | — | `{order, items, payment, delivery}` |
| POST | `/api/orders/:id/cancel` | CUSTOMER | — | `{order}` |
| POST | `/api/orders/:id/review` | CUSTOMER | `{rating, comment?}` | `{review}` |
| POST | `/api/orders/:id/payment` | CUSTOMER | `{method}` | `{payment, order}` |

### Restaurant Order Management

| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| GET | `/api/restaurant/orders` | RESTAURANT_ADMIN | Query: `?status&fromDate&toDate&page&pageSize` | `{data: [Order], pagination}` |
| POST | `/api/restaurant/orders/:id/accept` | RESTAURANT_ADMIN | — | `{order}` |
| POST | `/api/restaurant/orders/:id/reject` | RESTAURANT_ADMIN | — | `{order}` |
| POST | `/api/restaurant/orders/:id/status` | RESTAURANT_ADMIN | `{status}` | `{order}` |

### Rider

| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| GET | `/api/rider/profile` | RIDER | — | `{rider}` |
| PATCH | `/api/rider/profile/availability` | RIDER | `{isAvailable}` | `{rider}` |
| GET | `/api/rider/assignments` | RIDER | Query: `?status` | `{data: [Assignment]}` |
| POST | `/api/rider/assignments/:id/accept` | RIDER | — | `{assignment}` |
| POST | `/api/rider/assignments/:id/reject` | RIDER | — | `{message}` |
| POST | `/api/rider/assignments/:id/pickup` | RIDER | — | `{assignment, order}` |
| POST | `/api/rider/assignments/:id/delivered` | RIDER | — | `{assignment, order}` |
| GET | `/api/rider/history` | RIDER | Query: `?fromDate&toDate&page&pageSize` | `{data: [Assignment], pagination}` |

### Admin

| Method | Path | Auth | Request Body | Response |
|--------|------|------|--------------|----------|
| GET | `/api/admin/users` | SUPER_ADMIN | Query: `?role&isActive&page&pageSize` | `{data: [User], pagination}` |
| PATCH | `/api/admin/users/:id` | SUPER_ADMIN | `{isActive}` | `{user}` |
| GET | `/api/admin/restaurants` | SUPER_ADMIN | Query: `?isApproved&isActive&page&pageSize` | `{data: [Restaurant], pagination}` |
| PATCH | `/api/admin/restaurants/:id/approve` | SUPER_ADMIN | — | `{restaurant}` |
| PATCH | `/api/admin/restaurants/:id/suspend` | SUPER_ADMIN | — | `{restaurant}` |
| GET | `/api/admin/settings` | SUPER_ADMIN | — | `{settings: {key: value}}` |
| PUT | `/api/admin/settings/:key` | SUPER_ADMIN | `{value}` | `{setting}` |
| GET | `/api/admin/coupons` | SUPER_ADMIN | Query: `?isActive&page&pageSize` | `{data: [Coupon], pagination}` |
| POST | `/api/admin/coupons` | SUPER_ADMIN | `{code, type, value, minOrderAmount, maxUses?, expiresAt?}` | `{coupon}` |
| PUT | `/api/admin/coupons/:id` | SUPER_ADMIN | `{code?, type?, value?, minOrderAmount?, maxUses?, expiresAt?}` | `{coupon}` |
| PATCH | `/api/admin/coupons/:id/deactivate` | SUPER_ADMIN | — | `{coupon}` |
| GET | `/api/admin/orders` | SUPER_ADMIN | Query: `?status&restaurantId&fromDate&toDate&page&pageSize` | `{data: [Order], pagination}` |
| GET | `/api/admin/orders/:id` | SUPER_ADMIN | — | `{order, items, payment, delivery, customer, restaurant}` |
| GET | `/api/admin/reports/sales` | SUPER_ADMIN | Query: `?fromDate&toDate` | `{totalOrders, totalRevenue, totalDiscounts, daily: [...]}` |
| GET | `/api/admin/reports/restaurants` | SUPER_ADMIN | — | `{data: [RestaurantStats]}` |
| GET | `/api/admin/reports/popular-items` | SUPER_ADMIN | — | `{data: [ItemStats]}` |
| GET | `/api/admin/reports/rider-performance` | SUPER_ADMIN | Query: `?fromDate&toDate` | `{data: [RiderStats]}` |

---

## Authentication and Authorization Design

### JWT Flow

```
1. POST /api/auth/login
   → Verify password with bcrypt
   → Sign accessToken: jwt.sign({id, email, role}, JWT_SECRET, {expiresIn: '15m'})
   → Sign refreshToken: jwt.sign({id}, JWT_REFRESH_SECRET, {expiresIn: '7d'})
   → Return {accessToken, refreshToken, user}

2. Protected request
   → Client: Authorization: Bearer <accessToken>
   → auth middleware: jwt.verify(token, JWT_SECRET) → req.user = {id, email, role}
   → requireRole checks req.user.role

3. POST /api/auth/refresh
   → jwt.verify(refreshToken, JWT_REFRESH_SECRET) → {id}
   → Load user from DB, verify isActive
   → Sign new accessToken → return {accessToken}

4. POST /api/auth/logout
   → Token blacklist (store jti in DB or Redis) OR
   → Stateless: advise client to delete token; access token expires in 15 min
```

### RBAC Table

| Endpoint Group | CUSTOMER | RESTAURANT_ADMIN | RIDER | SUPER_ADMIN |
|---------------|----------|-----------------|-------|-------------|
| `POST /api/auth/*` | ✓ | ✓ | ✓ | ✓ |
| `GET /api/restaurants` (list/detail) | ✓ | ✓ | ✓ | ✓ |
| `GET /api/restaurants/:id/menu` | ✓ | ✓ | ✓ | ✓ |
| `PUT /api/restaurants/:id` | — | ✓ | — | ✓ |
| `/api/restaurants/:id/categories/*` | — | ✓ | — | ✓ |
| `/api/restaurants/:id/items/*` | — | ✓ | — | ✓ |
| `/api/customers/*` | ✓ | — | — | ✓ |
| `/api/cart/*` | ✓ | — | — | — |
| `/api/coupons/validate` | ✓ | — | — | — |
| `POST /api/orders` | ✓ | — | — | — |
| `GET /api/orders` | ✓ | — | — | ✓ |
| `POST /api/orders/:id/cancel` | ✓ | — | — | ✓ |
| `POST /api/orders/:id/review` | ✓ | — | — | — |
| `/api/restaurant/orders/*` | — | ✓ | — | ✓ |
| `/api/rider/*` | — | — | ✓ | ✓ |
| `/api/admin/*` | — | — | — | ✓ |

---

## Sequence Diagrams

### 1. Customer Places an Order

```mermaid
sequenceDiagram
    participant C as Customer Browser
    participant API as Express API
    participant DB as PostgreSQL

    C->>API: GET /api/restaurants
    API->>DB: findMany(isActive=true, isApproved=true)
    DB-->>API: [restaurants]
    API-->>C: 200 { data: [restaurants] }

    C->>API: GET /api/restaurants/:id/menu
    API->>DB: findUnique(id) + categories + items
    DB-->>API: restaurant with categories and items
    API-->>C: 200 { categories: [...] }

    C->>API: POST /api/cart (foodItemId, quantity)
    API->>DB: upsert CartItem, update Cart.restaurantId
    DB-->>API: updated cart
    API-->>C: 200 { cart, subtotal }

    C->>API: POST /api/coupons/validate (code, subtotal)
    API->>DB: findUnique coupon, check validity
    DB-->>API: coupon record
    API-->>C: 200 { coupon, discountAmount }

    C->>API: POST /api/orders (deliveryAddressId, paymentMethod, couponCode)
    API->>DB: Begin transaction
    API->>DB: Validate cart, calculate totals
    API->>DB: Create Order + OrderItems (snapshots)
    API->>DB: Deduct stock if tracked
    API->>DB: Clear Cart
    API->>DB: Create Payment record
    API->>DB: Commit transaction
    DB-->>API: order record
    API-->>C: 201 { order }
```

### 2. Restaurant Accepts and Updates Order Status

```mermaid
sequenceDiagram
    participant R as Restaurant Admin Browser
    participant API as Express API
    participant DB as PostgreSQL

    R->>API: GET /api/restaurant/orders?status=PENDING
    API->>DB: findMany(restaurantId, status=PENDING, orderBy createdAt asc)
    DB-->>API: [pending orders]
    API-->>R: 200 { data: [orders] }

    R->>API: POST /api/restaurant/orders/:id/accept
    API->>DB: Validate order status is PENDING
    API->>DB: Update order.status = ACCEPTED
    DB-->>API: updated order
    API-->>R: 200 { order }

    R->>API: POST /api/restaurant/orders/:id/status { status: "PREPARING" }
    API->>DB: Validate ACCEPTED -> PREPARING transition
    API->>DB: Update order.status = PREPARING
    DB-->>API: updated order
    API-->>R: 200 { order }

    R->>API: POST /api/restaurant/orders/:id/status { status: "READY_FOR_PICKUP" }
    API->>DB: Validate PREPARING -> READY_FOR_PICKUP transition
    API->>DB: Update order.status = READY_FOR_PICKUP
    API->>DB: findFirst RiderProfile where isAvailable=true
    API->>DB: Create DeliveryAssignment(orderId, riderId)
    API->>DB: Update RiderProfile.isAvailable = false
    DB-->>API: assignment created
    API-->>R: 200 { order }
```

### 3. Rider Picks Up and Delivers

```mermaid
sequenceDiagram
    participant RI as Rider Browser
    participant API as Express API
    participant DB as PostgreSQL

    RI->>API: GET /api/rider/assignments?status=active
    API->>DB: findMany assignments where riderId = req.user.riderId
    DB-->>API: [assignments]
    API-->>RI: 200 { data: [assignments] }

    RI->>API: POST /api/rider/assignments/:id/accept
    API->>DB: Update assignment.acceptedAt = now(), status = ACCEPTED
    DB-->>API: updated assignment
    API-->>RI: 200 { assignment }

    RI->>API: POST /api/rider/assignments/:id/pickup
    API->>DB: Update assignment.pickedUpAt = now()
    API->>DB: Update order.status = PICKED_UP
    DB-->>API: updated records
    API-->>RI: 200 { assignment, order }

    RI->>API: POST /api/rider/assignments/:id/delivered
    API->>DB: Update assignment.deliveredAt = now(), status = DELIVERED
    API->>DB: Update order.status = DELIVERED
    API->>DB: If paymentMethod=CASH: update payment.status = PAID
    API->>DB: Update riderProfile.isAvailable = true
    DB-->>API: updated records
    API-->>RI: 200 { assignment, order }
```

---

## Error Handling Strategy

### Standard Error Response Shape

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description",
    "details": [
      { "field": "email", "message": "Invalid email format" }
    ]
  }
}
```

`details` is optional and used for validation errors (field-level messages).

### Error Code Catalogue

| HTTP Status | Error Code | Trigger |
|-------------|-----------|---------|
| 400 | `VALIDATION_ERROR` | Zod schema fails |
| 400 | `INVALID_CURRENT_PASSWORD` | Wrong current password |
| 401 | `AUTHENTICATION_REQUIRED` | No token or expired token |
| 401 | `INVALID_CREDENTIALS` | Wrong email or password at login |
| 401 | `INVALID_REFRESH_TOKEN` | Bad or expired refresh token |
| 403 | `FORBIDDEN` | Wrong role or resource ownership mismatch |
| 403 | `ACCOUNT_DISABLED` | User.isActive = false |
| 404 | `NOT_FOUND` | Resource not found |
| 409 | `EMAIL_EXISTS` | Duplicate email at registration |
| 409 | `REVIEW_EXISTS` | Duplicate review for same order |
| 422 | `ORDER_BELOW_MINIMUM` | Subtotal < $10.00 |
| 422 | `CART_RESTAURANT_MISMATCH` | Adding item from different restaurant |
| 422 | `ITEM_UNAVAILABLE` | FoodItem.isAvailable = false |
| 422 | `COUPON_INVALID` | Coupon not found or inactive |
| 422 | `COUPON_EXPIRED` | Coupon past expiresAt |
| 422 | `COUPON_MIN_NOT_MET` | Order subtotal below coupon minimum |
| 422 | `CANNOT_CANCEL` | Order past cancellable window |
| 422 | `INVALID_STATUS_TRANSITION` | Invalid order status machine transition |
| 422 | `INSUFFICIENT_STOCK` | Stock would go below 0 |
| 422 | `REVIEW_NOT_ALLOWED` | Order not yet DELIVERED |
| 422 | `CART_INVALID` | Cart empty or restaurant inactive |
| 500 | `INTERNAL_ERROR` | Unexpected server error |

### Global Error Handler

```js
// backend/src/middleware/errorHandler.js
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message, details: err.details }
    });
  }
  // Prisma unique constraint violation
  if (err.code === 'P2002') {
    return res.status(409).json({
      success: false,
      error: { code: 'CONFLICT', message: 'Resource already exists' }
    });
  }
  // Unexpected error — do not expose internals
  console.error(err);
  return res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' }
  });
}
```

---

## Testing Strategy

### Scope

This spec covers the full backend and frontend of the Food Delivery Application. Testing is organized at three levels.

### Unit Tests (Jest)

**Location:** `backend/tests/unit/`

Covered modules and what to test:

| Module | Test Focus |
|--------|-----------|
| `pricing.js` | Tax calculation, delivery fee threshold, total calculation, edge cases ($0 discount, exactly $30) |
| `auth.service.js` | bcrypt hash/compare, JWT sign/verify, duplicate email, disabled account |
| `cart.service.js` | Add item, same-restaurant validation, quantity merge, remove last item |
| `order.service.js` | Total calculation with/without coupon, minimum order enforcement, cart clearing |
| `coupon.service.js` | PERCENTAGE calculation, FIXED calculation, expired check, min order check, usage limit |
| `rider.service.js` | Auto-assignment logic, no available rider case |
| `order status machine` | Valid transitions, invalid transitions throw AppError |

### Integration Tests (Supertest)

**Location:** `backend/tests/integration/`

Every API endpoint gets at minimum:
- Happy path (correct status code and response shape)
- 401 Unauthorized (no token)
- 403 Forbidden (wrong role)
- 400 Validation error (missing/invalid body)
- 404 Not found (non-existent resource ID)
- Domain-specific error cases per acceptance criteria

### E2E Tests (Playwright)

**Location:** `frontend/e2e/`

Minimum smoke suite:
1. Customer registers → logs in → browses restaurants → adds to cart → checks out
2. Restaurant admin logs in → views pending orders → accepts an order → marks as preparing
3. Rider logs in → views assignments → marks as picked up → marks as delivered
4. Super admin logs in → views dashboard → approves a restaurant

### Coverage Target

- Backend `src/`: minimum 80% lines, functions, statements; 75% branches
- Run: `cd backend && npm test -- --coverage`
- Coverage enforced in `jest.config.js` via `coverageThreshold`
