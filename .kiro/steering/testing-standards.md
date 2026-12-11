---
inclusion: fileMatch
fileMatch: "**/*.test.{js,jsx}"
---

# Testing Standards Steering

## Testing Philosophy

- Tests document behavior; a failing test is a contract violation
- Write tests alongside code, not after
- Test public behavior, not implementation details
- Prefer many small focused tests over few large ones
- Mocks are for external dependencies (DB, HTTP calls); do not mock your own code

## Coverage Requirements

| Metric | Threshold |
|--------|-----------|
| Lines | 80% |
| Functions | 80% |
| Branches | 75% |
| Statements | 80% |

Coverage enforcement is in `jest.config.js` via `coverageThreshold`. A build that drops below threshold fails CI.

## Test File Organization

```
backend/tests/
├── unit/
│   ├── auth.service.test.js      # Service-layer unit tests
│   ├── cart.service.test.js
│   ├── order.service.test.js
│   ├── coupon.service.test.js
│   └── pricing.test.js
└── integration/
    ├── auth.test.js              # Supertest API endpoint tests
    ├── customer.test.js
    ├── restaurant.test.js
    ├── cart.test.js
    ├── order.test.js
    ├── rider.test.js
    └── admin.test.js
```

## Unit Test Pattern (Jest)

```js
const { someService } = require('../../src/services/some.service');
const prisma = require('../../src/config/database');

jest.mock('../../src/config/database');

describe('SomeService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('someMethod', () => {
    it('should return expected result for valid input', async () => {
      // Arrange
      prisma.someModel.findUnique.mockResolvedValue({ id: 1, name: 'Test' });

      // Act
      const result = await someService.someMethod(1);

      // Assert
      expect(result).toEqual({ id: 1, name: 'Test' });
    });

    it('should throw AppError when resource not found', async () => {
      // Arrange
      prisma.someModel.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(someService.someMethod(999)).rejects.toThrow('Not found');
    });
  });
});
```

## Integration Test Pattern (Supertest)

```js
const request = require('supertest');
const app = require('../../src/app');
const prisma = require('../../src/config/database');

describe('POST /api/auth/register', () => {
  beforeEach(async () => {
    // Clean up test data
    await prisma.user.deleteMany({ where: { email: { contains: '@test.com' } } });
  });

  it('should register a new customer and return 201 with token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@test.com',
        password: 'Password123!',
        phone: '0501234567',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.email).toBe('jane@test.com');
    expect(res.body.data.user.passwordHash).toBeUndefined(); // never expose hash
  });

  it('should return 409 when email is already registered', async () => {
    // Create existing user first
    await request(app).post('/api/auth/register').send({
      firstName: 'Jane', lastName: 'Doe', email: 'jane@test.com',
      password: 'Password123!', phone: '0501234567',
    });

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Jane2', lastName: 'Doe2', email: 'jane@test.com',
        password: 'Password123!', phone: '0509999999',
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_EXISTS');
  });
});
```

## Test Naming Convention

```
describe('<ServiceOrEndpoint>')
  describe('<methodOrVerb> <path>')
    it('should <expected behavior> when <condition>')
    it('should return <statusCode> when <error condition>')
```

## What to Test

### Services (Unit Tests)

For every service function, test:
- Happy path: valid inputs produce expected output
- Not found: resource does not exist
- Validation error: invalid input rejected
- Business rule: specific business rules enforced (e.g., minimum order, cancel window)
- Edge cases: boundary values, empty collections, zero quantities

### Controllers / Endpoints (Integration Tests)

For every endpoint, test:
- Happy path: returns correct status and body shape
- Authentication: returns 401 without token
- Authorization: returns 403 with wrong role
- Validation: returns 400 with invalid body
- Not found: returns 404 for missing resource
- Conflict: returns 409 for duplicate constraints

## Test Data

- Use unique identifiers: append timestamp or uuid to emails/names to avoid collisions
- Clean up created test data in `afterEach` or `afterAll`
- Never depend on seed data being present; create test fixtures in test setup
- For integration tests, use a dedicated test database (set `DATABASE_URL` to test DB in `jest.config.js`)

## Mocking Strategy

| Dependency | Mock Strategy |
|-----------|--------------|
| Prisma (unit tests) | `jest.mock('../../src/config/database')` |
| JWT generation | Mock `src/utils/jwt.js` |
| bcrypt | Mock for unit tests only; use real bcrypt for integration |
| External HTTP | No external HTTP in MVP; mock if added |

## Running Tests

```bash
# All tests with coverage
cd backend && npm test

# Specific test file
npm test -- tests/unit/auth.service.test.js

# Watch mode (development only — do not use in CI)
npm test -- --watch
```

## Playwright E2E Tests (Smoke Suite)

Located in `frontend/e2e/`. Run against a live dev environment.

Minimum smoke tests:
1. Customer can register and log in
2. Customer can browse restaurants and view a menu
3. Customer can add items to cart and proceed to checkout
4. Restaurant admin can log in and view incoming orders
5. Super admin can log in and view the dashboard

Run: `npx playwright test`
