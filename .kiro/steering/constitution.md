---
inclusion: always
---

# Project Constitution

## Purpose

This document defines the non-negotiable standards that govern every contribution to the Food Delivery Application. All agents and developers must follow these rules without exception.

---

## Definition of Ready (DoR)

A task MUST NOT begin implementation until all of the following are true:

1. The task references at least one requirement ID from `requirements.md`
2. All acceptance criteria for those requirement IDs are written and approved
3. The design document addresses the components being built
4. All blocking dependencies have been completed
5. The task description is unambiguous — no open interpretation questions
6. `planning/project-state.md` shows the task as "In Progress" before work starts

---

## Definition of Done (DoD)

A task is COMPLETE only when ALL of the following are true:

1. All acceptance criteria for referenced requirement IDs pass
2. Unit tests cover the new code (minimum 1 test per service function)
3. API integration tests (Supertest) cover every new endpoint
4. Code coverage for `backend/src/` remains at or above **80%**
5. ESLint reports zero errors (warnings allowed, must not introduce new ones)
6. The application remains runnable: `GET /api/health` returns `{"status":"ok"}`
7. No secrets, tokens, or passwords appear in committed code or logs
8. `planning/project-state.md` updated to reflect the task as "Completed"
9. `planning/approval-log.md` updated if a formal approval was required

---

## Coding Standards

### Universal

- Write code that is correct first, then readable, then fast
- Each function does exactly one thing
- Functions longer than 40 lines MUST be split
- No commented-out code committed; use git history instead
- No `TODO:` or `FIXME:` comments in committed code without a linked task ID
- Magic numbers must be named constants; no bare `0.10`, `2.99`, `10.00` in logic code

### Backend

- **Service layer**: contains all business logic; no `req`/`res` objects enter services
- **Controller layer**: calls services, handles HTTP concerns only
- **Route layer**: mounts controllers on paths; no logic here
- All database access through Prisma; no raw SQL strings
- Input validation with Zod before controller execution
- Use `AppError` class (from `src/utils/errors.js`) for all thrown errors
- Never `catch` and silently swallow errors; always rethrow or pass to `next(err)`
- Async route handlers always wrapped with `express-async-errors` or manual try/catch

### Frontend

- Functional components with hooks only; no class components
- Props validated with PropTypes or TypeScript interfaces (choose one)
- Side effects in `useEffect`; never in render body
- No direct DOM manipulation
- API calls only through `src/api/client.js`
- Loading and error states handled for every async operation
- Accessible markup: semantic HTML, ARIA labels where needed
- Forms must show validation errors to the user before submit

---

## Security Rules

1. **No secrets in code**: JWT secrets, DB passwords, API keys live in `.env` only
2. **No secrets in logs**: passwords, tokens, card numbers must never appear in `console.log` or error messages
3. **Input sanitization**: all user inputs validated with Zod before processing
4. **Authentication**: every protected route uses the `auth` middleware
5. **Authorization**: every role-restricted route uses the `requireRole` middleware
6. **SQL injection**: use Prisma parameterized queries only; never concatenate user data into queries
7. **Password storage**: bcrypt with 12 rounds; never store plaintext passwords
8. **JWT**: short-lived access tokens (15 min); refresh tokens (7 days) stored securely
9. **CORS**: allow only `FRONTEND_URL` from env; no wildcard `*` in production
10. **Rate limiting**: apply `express-rate-limit` to all auth endpoints (stricter) and all other endpoints
11. **Helmet**: always enabled in Express app
12. **Error responses**: never expose stack traces or internal paths in API error responses
13. **User enumeration**: auth error messages must not reveal whether email exists (use generic messages for login failures; email-exists check is acceptable only at registration)

---

## Coverage Threshold

| Metric | Minimum |
|--------|---------|
| Lines | 80% |
| Functions | 80% |
| Branches | 75% |
| Statements | 80% |

Coverage checked automatically in CI. A PR that drops coverage below threshold is blocked.

---

## Git Commit Message Format

```
<type>(<scope>): <short summary>

<body — optional>

<footer — optional, refs: REQ-ID or task number>
```

Types: `feat`, `fix`, `test`, `refactor`, `docs`, `chore`, `style`

Examples:
```
feat(auth): implement JWT refresh token rotation
fix(order): correct tax calculation for free delivery orders
test(cart): add cross-restaurant validation tests
```

---

## Review Checklist

Before marking any task as done:

- [ ] All referenced requirement IDs are satisfied
- [ ] Tests written and passing
- [ ] Coverage threshold maintained
- [ ] ESLint clean
- [ ] No secrets committed
- [ ] `project-state.md` updated
- [ ] Health check still passes
- [ ] No breaking changes to existing passing tests
