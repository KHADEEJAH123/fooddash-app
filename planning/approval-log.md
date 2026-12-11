# Approval Log

## Food Delivery Application

This log records all formal approvals for spec phases, design decisions, and significant changes.

---

## Approval Format

```
### APPROVAL-NNN
- **Date:** YYYY-MM-DD
- **Document/Item:** <what was approved>
- **Approved By:** <role or person>
- **Notes:** <any conditions or follow-ups>
```

---

## Approvals

### APPROVAL-001
- **Date:** 2025-01-01
- **Document/Item:** Business Defaults locked in
- **Approved By:** Product Owner (User)
- **Notes:**
  - Tax: 10% flat rate, excluded from displayed prices
  - Delivery fee: $2.99 fixed
  - Minimum order: $10.00
  - Free delivery threshold: $30.00
  - Payments: Cash on Delivery + simulated card
  - Order cancellation: before restaurant accepts only
  - Rider assignment: automatic, first available
  - Coupons: percentage-off and fixed-amount, MVP included
  - Single-branch restaurants

### APPROVAL-002
- **Date:** 2025-01-01
- **Document/Item:** Technology Stack
- **Approved By:** Product Owner (User)
- **Notes:**
  - Frontend: React + Vite + Tailwind CSS
  - Backend: Node.js v20 LTS + Express
  - Database: PostgreSQL + Prisma ORM
  - Auth: JWT + bcrypt
  - Validation: Zod
  - Testing: Jest + Supertest + Playwright

### APPROVAL-003
- **Date:** 2025-01-01
- **Document/Item:** Requirement IDs finalized (AUTH, CUS, ORD, RES, RID, ADM series)
- **Approved By:** Product Owner (User)
- **Notes:** Full list in .kiro/specs/00-foundation/requirements.md

### APPROVAL-004
- **Date:** 2025-01-01
- **Document/Item:** Foundation Spec — requirements.md
- **Approved By:** Pending Product Owner Review
- **Notes:** Awaiting sign-off after user review

### APPROVAL-005
- **Date:** 2025-01-01
- **Document/Item:** Foundation Spec — design.md
- **Approved By:** Pending Product Owner Review
- **Notes:** Awaiting sign-off after user review

### APPROVAL-006
- **Date:** 2025-01-01
- **Document/Item:** Foundation Spec — tasks.md
- **Approved By:** Pending Product Owner Review
- **Notes:** Awaiting sign-off after user review

---

## Pending Approvals

| Item | Requested By | Date Requested | Status |
|------|-------------|----------------|--------|
| requirements.md | Workflow | 2025-01-01 | Pending |
| design.md | Workflow | 2025-01-01 | Pending |
| tasks.md | Workflow | 2025-01-01 | Pending |
