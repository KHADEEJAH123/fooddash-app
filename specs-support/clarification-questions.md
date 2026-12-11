# Clarification Questions & Answers

## Food Delivery Application

This table records all clarification questions asked during spec creation and their answers.

---

| # | Question | Answer | Source | Date |
|---|----------|--------|--------|------|
| 1 | Is this a single-branch or multi-branch restaurant platform? | Single-branch restaurants only (MVP) | User / Business Defaults | 2025-01-01 |
| 2 | What is the tax rate and how is it displayed? | 10% flat rate, excluded from displayed prices (added at checkout) | User / Business Defaults | 2025-01-01 |
| 3 | What is the delivery fee? | $2.99 fixed for all orders | User / Business Defaults | 2025-01-01 |
| 4 | Is there a free delivery threshold? | Yes, orders $30.00 and above get free delivery | User / Business Defaults | 2025-01-01 |
| 5 | What is the minimum order amount? | $10.00 | User / Business Defaults | 2025-01-01 |
| 6 | What payment methods are supported? | Cash on Delivery (COD) and simulated card payment | User / Business Defaults | 2025-01-01 |
| 7 | Can customers cancel orders? | Yes, only before the restaurant accepts the order | User / Business Defaults | 2025-01-01 |
| 8 | How are riders assigned to orders? | Automatically — first available rider | User / Business Defaults | 2025-01-01 |
| 9 | Are coupons included in MVP? | Yes — percentage-off and fixed-amount types | User / Business Defaults | 2025-01-01 |
| 10 | What frontend framework? | React + Vite + Tailwind CSS | User / Business Defaults | 2025-01-01 |
| 11 | What backend framework and runtime? | Node.js v20 LTS + Express | User / Business Defaults | 2025-01-01 |
| 12 | What database and ORM? | PostgreSQL + Prisma ORM | User / Business Defaults | 2025-01-01 |
| 13 | What authentication approach? | JWT + bcrypt | User / Business Defaults | 2025-01-01 |
| 14 | What validation library? | Zod | User / Business Defaults | 2025-01-01 |
| 15 | What testing frameworks? | Jest + Supertest (backend), Playwright (E2E) | User / Business Defaults | 2025-01-01 |
| 16 | What user roles are needed? | Customer, Restaurant Admin, Rider, Super Admin | User / Business Defaults | 2025-01-01 |
| 17 | Is real-time needed for order status? | Yes — real-time order status updates (ORD-02) | User / Business Defaults | 2025-01-01 |
| 18 | Is stock tracking needed for food items? | Yes — deduct from stock if tracked (ORD-01) | User / Business Defaults | 2025-01-01 |
| 19 | Are reviews and ratings needed in MVP? | Yes — customer can rate restaurant/order after delivery | User / Business Defaults | 2025-01-01 |
| 20 | Are admin reporting features needed in MVP? | Yes — sales by date, by restaurant, popular items, rider performance | User / Business Defaults | 2025-01-01 |

---

## Open Questions

_None outstanding — all business defaults locked in._
