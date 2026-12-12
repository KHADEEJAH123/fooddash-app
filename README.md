# FoodDash — Food Delivery Application

A full-stack food delivery platform built with React + Vite (frontend) and Node.js + Express + PostgreSQL + Prisma (backend).

- **Live Frontend:** https://fooddash-frontend-a5wb.onrender.com
- **Live Backend API:** https://fooddash-api-03lv.onrender.com/api
- **API Health Check:** https://fooddash-api-03lv.onrender.com/api/health
- **Repository:** https://github.com/KHADEEJAH123/fooddash-app

---

## Quick Start

### Prerequisites

- Node.js v20+
- PostgreSQL 15+
- npm 10+

### Setup

```bash
# 1. Enter the project directory
cd kiro

# 2. Configure environment variables
cp backend/.env.example backend/.env
# Edit backend/.env and fill in DATABASE_URL, JWT secrets, and optional SMTP_* settings

# 3. Install backend dependencies
cd backend
npm install

# 4. Generate Prisma client, run migrations, and seed demo data
npm run build
npm run db:migrate:deploy
node prisma/seed.cjs
# (Use `node prisma/seed.cjs --force` to reset and re-seed an existing database)

# 5. Start backend
npm run dev

# 6. Install frontend dependencies (new terminal)
cd ../frontend
npm install

# 7. Start frontend
npm run dev
```

The frontend runs locally on **http://localhost:5173** (or **http://localhost:3000** when served with `serve`) and the backend API on **http://localhost:5000**.

### Quick Start with Scripts

```bash
# Windows — run from project root
scripts\setup-db.bat       # First-time DB setup
scripts\start-all.bat      # Start both servers
```

---

## SMTP Email Configuration

FoodDash uses `nodemailer` ([backend/src/services/emailService.js](backend/src/services/emailService.js)) to send non-blocking transactional emails for:
- **User registration** (welcome email)
- **Order placement** (order confirmation)
- **Order lifecycle updates** (`ACCEPTED`, `REJECTED`, `PREPARING`, `READY_FOR_PICKUP`, `PICKED_UP`, `DELIVERED`, `CANCELLED`)

If `SMTP_*` variables are not set, the backend safely skips email sending without failing requests.

### Environment Variables

Add these to `backend/.env` (local) and to **Render → `fooddash-api` → Environment** (production):

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
EMAIL_FROM=fooddash <your-email@gmail.com>
```

### Verify SMTP (Super Admin)

- `GET /api/admin/smtp/status` — checks whether SMTP is configured and verifies the connection (`transporter.verify()`).
- `POST /api/admin/smtp/test` — sends a test email to `{ "to": "recipient@example.com" }` (defaults to the logged-in admin's email).

---

## Project Structure

```
food-delivery/
├── backend/
│   ├── prisma/
│   │   ├── migrations/       # Prisma SQL migrations
│   │   ├── schema.prisma     # Database schema
│   │   └── seed.cjs          # Idempotent seed script
│   ├── src/
│   │   ├── config/           # DB config
│   │   ├── middleware/       # Auth, RBAC, error handling, validation
│   │   ├── routes/           # Express routers
│   │   ├── services/         # Business logic + emailService (SMTP)
│   │   └── utils/            # Helpers (errors, pricing, response)
│   ├── tests/                # Jest + Supertest unit/API tests
│   └── package.json
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/              # Axios client
│       ├── components/       # Reusable UI components
│       ├── contexts/         # React contexts (Auth, Cart)
│       └── pages/            # Page-level components
├── e2e/                      # Playwright API, POM UI, and production smoke tests
├── qa/                       # User stories, test cases, RTM, reports
├── docs/
│   ├── local-deployment-guide.md
│   ├── render-deployment-guide.md
│   └── api-specification.md
├── planning/
│   ├── project-state.md      # Task and progress tracking
│   └── approval-log.md       # Formal approvals
├── scripts/                  # Windows batch scripts
├── render.yaml               # Render Blueprint configuration
├── .env.example
├── .gitignore
└── README.md
```

---

## User Roles

| Role | Description |
|------|-------------|
| **Customer** | Browse restaurants, place orders, track deliveries |
| **Restaurant Admin** | Manage menu, accept/reject orders, update prep status |
| **Rider** | Accept delivery assignments, update delivery status |
| **Super Admin** | Manage platform, users, restaurants, coupons, reports |

---

## Business Rules

| Rule | Value |
|------|-------|
| Minimum order amount | $10.00 |
| Delivery fee | $2.99 (fixed) |
| Free delivery threshold | $30.00+ |
| Tax rate | 10% (added at checkout, not shown in item prices) |
| Coupon types | Percentage-off, Fixed-amount |
| Order cancellation | Only before restaurant accepts |
| Rider assignment | Automatic — first available rider |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router v7, Axios |
| Backend | Node.js, Express 5, JWT, bcryptjs, Zod, Nodemailer |
| Database | PostgreSQL 15, Prisma 7 (`@prisma/adapter-pg`) |
| Testing | Jest, Supertest, Playwright |
| Hosting | Render (Web Services + Managed PostgreSQL) |

---

## API Health Check

```bash
curl http://localhost:5000/api/health
# {"status":"ok","timestamp":"...","database":"connected"}
```

---

## Documentation

- [Local Deployment Guide](docs/local-deployment-guide.md)
- [Render Deployment Guide](docs/render-deployment-guide.md)
- [API Specification](docs/api-specification.md)
- [User Stories](qa/01-user-stories.md)
- [Project State](planning/project-state.md)

---

## License

Internal project — all rights reserved.
