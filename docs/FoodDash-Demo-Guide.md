# FoodDash — Viva & Live Demo Guide

**Project:** FoodDash Food Delivery Application  
**Author:** Khadeejah Ashraf  
**Date:** 2026-12-12  

---

## 1. Live URLs & Links

| Resource | URL |
|---|---|
| **Live Frontend (Render)** | https://fooddash-frontend-a5wb.onrender.com |
| **Live Backend API (Render)** | https://fooddash-api-03lv.onrender.com/api |
| **API Health Check** | https://fooddash-api-03lv.onrender.com/api/health |
| **Jira Board (`FOOD`)** | https://nu-team-yy8k9q73.atlassian.net/jira/core/projects/FOOD/board |
| **GitHub Repository** | https://github.com/KHADEEJAH123/fooddash-app |
| **GitHub Actions CI** | https://github.com/KHADEEJAH123/fooddash-app/actions |

---

## 2. Demo Credentials (Seeded on Render & Local)

| Role | Email | Password |
|---|---|---|
| **Super Admin** | `admin@foodapp.com` | `Admin@123` |
| **Customer 1** | `customer1@test.com` | `Customer@123` |
| **Customer 4** | `customer4@test.com` | `Customer@123` |
| **Restaurant Admin (Burger Palace)** | `owner@burgerpalace.com` | `Restaurant@123` |
| **Rider (Carlos)** | `carlos@rider.com` | `Rider@123` |

---

## 3. Deliverables Checklist (10 / 10)

| # | Deliverable | File / Location |
|---|---|---|
| — | Project Constitution | `.kiro/steering/constitution.md` (`docs/pdf/FoodDash-Constitution.pdf`) |
| **1** | Specifications / SRS & User Stories | `docs/FoodDash-SRS.md` (`docs/pdf/FoodDash-SRS.pdf`), `qa/01-user-stories.md`, Jira `FOOD` (30 stories) |
| **2** | Test Cases | `qa/02-test-cases.md`, Jira `FOOD` (86 sub-tasks including `TC-E2E-001`) |
| **3** | Traceability Matrix (RTM) | `qa/03-rtm.md`, `reports/rtm.csv` |
| **4** | Automation Framework (Playwright + POM) | `e2e/pages/*.cjs`, `e2e/pom-*.spec.cjs`, `e2e/pom-order-flow.spec.cjs` |
| **5** | AI Agents & MCP | `.kiro/agents/*.md`, `qa/05-ai-agents.md`, `.mcp.json` (Playwright MCP) |
| **6** | Orchestration Pipeline | `qa/06-orchestration.md`, `qa/run-qa-pipeline.cjs` |
| **7** | Test Execution Report | `qa/07-execution-report.md`, Playwright HTML Report (`npx playwright show-report`) |
| **8** | Defect Management | `qa/08-defect-report.md` (`docs/pdf/FoodDash-Defect-Report.pdf`) |
| **9** | Quality Dashboard | `qa/09-quality-dashboard.md`, `reports/dashboard.html` |
| **10** | Final Demo & CI | `docs/pdf/FoodDash-Demo-Guide.pdf`, `.github/workflows/ci.yml`, Render Live App |

---

## 4. VS Code Commands for Live Demo

Open `C:\Users\Khadeejah Ashraf\.gemini\antigravity\scratch\kiro` in **VS Code**, press **`Ctrl + ~`**, and run:

1. **Wake Render Backend (1 minute before demo):**
   Open https://fooddash-api-03lv.onrender.com/api/health in browser (`200 OK`, `database: "connected"`).

2. **Demo Complete End-to-End Ordering Flow (Customer → Restaurant → Rider → Review, ~45s):**
   ```powershell
   npm run test:live:order
   ```

3. **Run All 77 Live Tests Against Render (44 API + 33 Chrome UI):**
   ```powershell
   npm run test:live
   ```

4. **Open Playwright HTML Test Report (screenshots & videos):**
   ```powershell
   npx playwright show-report
   ```

5. **Run Backend Email / Brevo Unit Tests:**
   ```powershell
   cd backend; npx jest tests/emailService.test.js --forceExit; cd ..
   ```

6. **Verify Playwright MCP in VS Code:**
   Press **`Ctrl + Shift + P`** → **`MCP: List Servers`** → confirm `playwright` (`.mcp.json`) is enabled/running, or open Chat (`Ctrl + Alt + I`, Agent mode) and click the Tools icon.
