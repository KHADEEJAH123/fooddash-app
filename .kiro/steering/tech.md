---
inclusion: always
---

# Technology Stack Steering

## Canonical Stack

| Layer | Technology | Version | Notes |
|-------|-----------|---------|-------|
| Frontend framework | React | 18.x | Functional components + hooks only |
| Frontend build | Vite | 5.x | Dev server on port 3000 |
| Frontend styling | Tailwind CSS | 3.x | Utility-first; no inline styles |
| Frontend routing | React Router | v6 | Declarative routing |
| Frontend HTTP | Axios | 1.x | Configured instance with interceptors |
| Backend runtime | Node.js | v20 LTS | ESM or CommonJS (choose one, stay consistent) |
| Backend framework | Express | 4.x | No decorators; plain middleware pattern |
| Database | PostgreSQL | 15.x | Runs on port 5432 |
| ORM | Prisma | 5.x | Schema-first; migrations via `prisma migrate dev` |
| Auth — tokens | jsonwebtoken | 9.x | HS256 algorithm; access + refresh tokens |
| Auth — passwords | bcryptjs | 2.x | Salt rounds: 12 |
| Validation | Zod | 3.x | Validate all request bodies and env vars |
| Unit / API testing | Jest + Supertest | Jest 29.x | Backend tests only |
| E2E testing | Playwright | 1.x | UI smoke tests |
| Linting | ESLint | 8.x | Airbnb style guide base |

## Ports

| Service | Port |
|---------|------|
| Frontend (Vite dev server) | 3000 |
| Backend (Express) | 5000 |
| PostgreSQL | 5432 |

## Project Layout

```
D:\kiro\
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js       # Prisma client singleton
│   │   ├── controllers/          # One file per domain
│   │   ├── middleware/
│   │   │   ├── auth.js           # JWT verification
│   │   │   ├── rbac.js           # Role-based access control
│   │   │   └── errorHandler.js
│   │   ├── routes/               # One router per domain
│   │   ├── services/             # Business logic, no Express objects
│   │   └── utils/                # Pure helpers
│   ├── tests/
│   │   ├── unit/
│   │   └── integration/
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/
│       │   └── client.js         # Axios instance
│       ├── components/
│       ├── contexts/
│       │   ├── AuthContext.jsx
│       │   └── CartContext.jsx
│       ├── hooks/
│       ├── pages/
│       └── utils/
```

## Coding Standards

### Backend

- Use `async/await`; never use callbacks or `.then()` chains in service code
- Extract all business logic into `services/`; controllers call services and return HTTP responses
- Controllers must not contain SQL or Prisma queries directly
- Validate all incoming request bodies with a Zod schema before the controller runs
- Always use parameterized queries via Prisma; never build SQL strings
- Errors bubble up to the global error handler; never `res.send()` errors inline
- Environment variables accessed only via `src/config/env.js` (validated with Zod at startup)
- All routes grouped in `routes/`; imported into `app.js`

### Frontend

- Functional components only; no class components
- State lives in context or local component state; no Redux in MVP
- API calls go through `src/api/client.js`; never call `fetch` directly
- Forms validated with controlled inputs + Zod or manual validation helpers
- No business logic in JSX; extract to hooks
- Tailwind classes only; no `style={{...}}` props

### General

- Naming: `camelCase` for variables/functions, `PascalCase` for components/classes, `SCREAMING_SNAKE_CASE` for constants
- File names: `camelCase.js` for backend, `PascalCase.jsx` for React components
- Max line length: 100 characters
- Semicolons: required
- Quotes: single quotes in JS/JSX

## Testing Standards

- Target: **80% line coverage** minimum for backend `src/`
- Every new service function must have at least one unit test
- Every new API endpoint must have at least one Supertest integration test
- Tests live in `backend/tests/unit/` or `backend/tests/integration/`
- Test file naming: `<module>.test.js`
- Use `describe` / `it` blocks; not `test()`
- Mock Prisma with `jest.mock` or use a test database

## Security Defaults

- Helmet enabled on all Express responses
- CORS limited to `FRONTEND_URL` from env
- Rate limiting: 100 requests per 15 minutes per IP
- JWT secret and refresh secret in env vars; never hardcoded
- bcrypt salt rounds: 12
- All user-supplied IDs validated as integers or UUIDs before DB query
- SQL injection: impossible via Prisma parameterized queries; still validate inputs
- Passwords never logged or returned in API responses
