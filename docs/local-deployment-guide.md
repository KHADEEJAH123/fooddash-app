# FoodDash — Local Deployment Guide

## Prerequisites

- Node.js v20 LTS: https://nodejs.org
- PostgreSQL 15+: https://www.postgresql.org/download/windows/

## Quick Start

### Configure environment

Edit `D:\kiro\backend\.env`:
```
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/food_delivery
JWT_SECRET=any-random-32-character-string
JWT_REFRESH_SECRET=another-random-32-character-string
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```
If your password contains `@`, encode it as `%40`.

### Create databases (once)

In pgAdmin or psql:
```sql
CREATE DATABASE food_delivery;
CREATE DATABASE food_delivery_test;
```

### Run migrations and seed

```powershell
cd D:\kiro
npx prisma migrate dev --name init
npx prisma db seed
```

### Start the app

**Option 1:** Double-click `scripts\start-all.bat`

**Option 2:** Two PowerShell windows:
```powershell
# Window 1
cd D:\kiro\backend
npm start

# Window 2
cd D:\kiro\frontend
npm run dev
```

Then open http://localhost:3000

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Super Admin | admin@foodapp.com | Admin@123 |
| Customer | customer1@test.com | Customer@123 |
| Customer | customer2@test.com | Customer@123 |
| Restaurant Owner | owner@burgerpalace.com | Restaurant@123 |
| Restaurant Owner | owner@sushigarden.com | Restaurant@123 |
| Rider | rider1@test.com | Rider@123 |
| Rider | rider2@test.com | Rider@123 |

## Troubleshooting

**Port in use:**
```powershell
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**PostgreSQL not connecting:** Open Windows Services and start the postgresql-x64 service.

**Script execution disabled:**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
