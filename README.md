# Food Delivery Application

A full-stack food delivery platform built with React + Vite (frontend) and Node.js + Express + PostgreSQL (backend).

---

## Quick Start

### Prerequisites

- Node.js v20 LTS
- PostgreSQL 15+
- npm 10+

### Setup

```bash
# 1. Clone and enter the project
cd D:\kiro

# 2. Copy environment variables
cp .env.example .env
# Edit .env and fill in your DATABASE_URL and JWT secrets

# 3. Install backend dependencies
cd backend
npm install

# 4. Run database migrations and seed
npx prisma migrate dev
npx prisma db seed

# 5. Start backend
npm run dev

# 6. Install frontend dependencies (new terminal)
cd ../frontend
npm install

# 7. Start frontend
npm run dev
```

The frontend runs on **http://localhost:3000** and the backend API on **http://localhost:5000**.

### Quick Start with Scripts

```bash
# Windows — run from project root
scripts\setup-db.bat       # First-time DB setup
scripts\start-all.bat      # Start both servers
scripts\stop-all.bat       # Stop both servers
```

---

## Project Structure

```
food-delivery/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   └── seed.js           # Seed data
│   ├── src/
│   │   ├── config/           # DB config, constants
│   │   ├── controllers/      # Route handlers
│   │   ├── middleware/        # Auth, RBAC, error handling
│   │   ├── routes/           # Express routers
│   │   ├── services/         # Business logic
│   │   └── utils/            # Helpers
│   ├── tests/                # Jest + Supertest tests
│   ├── app.js                # Express app setup
│   └── server.js             # HTTP server entry point
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/              # Axios client + endpoint functions
│       ├── components/       # Reusable UI components
│       ├── contexts/         # React contexts (Auth, Cart)
│       ├── hooks/            # Custom React hooks
│       ├── pages/            # Page-level components
│       └── utils/            # Frontend helpers
├── docs/
│   ├── local-deployment-guide.md
│   └── api-specification.md
├── planning/
│   ├── project-state.md      # Task and progress tracking
│   └── approval-log.md       # Formal approvals
├── scripts/                  # Windows batch scripts
├── specs-support/            # Clarification Q&A
├── .kiro/
│   ├── specs/                # Kiro spec documents
│   ├── steering/             # AI steering instructions
│   ├── agents/               # Custom AI agent definitions
│   └── hooks/                # Kiro automation hooks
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
| Frontend | React 18, Vite, Tailwind CSS, React Router v6, Axios |
| Backend | Node.js v20 LTS, Express 4, JWT, bcryptjs, Zod |
| Database | PostgreSQL 15, Prisma ORM |
| Testing | Jest, Supertest, Playwright |
| Dev Tools | ESLint, Prettier |

---

## API Health Check

```bash
curl http://localhost:5000/api/health
# {"status":"ok","timestamp":"...","database":"connected"}
```

---

## Documentation

- [Local Deployment Guide](docs/local-deployment-guide.md)
- [API Specification](docs/api-specification.md)
- [Project State](planning/project-state.md)
- [Foundation Spec](../kiro/specs/00-foundation/requirements.md)

---

## License

Internal project — all rights reserved.
