# AI Agents in FoodDash QA

**Project:** FoodDash Food Delivery Application  
**Document:** Applied Software Testing — AI Agents & Tooling  
**Date:** 2026-12-06

---

## Overview

The FoodDash QA pipeline uses five specialised AI agents, each owning one stage of the testing lifecycle. The agents are co-ordinated by **Kiro** — an agentic IDE that reads spec files, maintains project state, and fires automation hooks on file-system events. Agents share a common context (project state, requirements, test results) and hand off artefacts in a linear chain.

```
  ┌────────────────────────────────────────────────────────────────────────┐
  │                      KIRO AGENT ORCHESTRATOR                          │
  │   reads: .kiro/specs/  planning/project-state.md  .kiro/hooks/        │
  └───────────────┬────────────────────────────────────────────────────────┘
                  │ spec tasks → agents
                  ▼
  ┌──────────────────┐    artefacts     ┌──────────────────────┐
  │  Agent 1         │ ───────────────► │  Agent 2             │
  │  Test Analyst    │  test cases      │  Automation Engineer │
  └──────────────────┘                  └──────────┬───────────┘
                                                   │ POM scripts
                                                   ▼
  ┌──────────────────┐    results       ┌──────────────────────┐
  │  Agent 4         │ ◄─────────────── │  Agent 3             │
  │  Defect Reporter │  failures        │  Test Executor       │
  └──────────┬───────┘                  └──────────────────────┘
             │ defect entries
             ▼
  ┌──────────────────────┐
  │  Agent 5             │
  │  Quality Dashboard   │
  └──────────────────────┘
```

---

## Agent 1: Test Analyst

### Role

The Test Analyst reads the project's requirements and user stories and produces structured, traceable test cases. It is the first agent in the pipeline and sets up everything that follows.

### Trigger

Fires when a new or updated `requirements.md` or `user-stories.md` file is saved in the workspace. Also invoked manually during the planning phase via `kiro spec run`.

### Inputs

- `.kiro/specs/00-foundation/requirements.md` — acceptance criteria per requirement ID
- `qa/01-user-stories.md` — 30 user stories with priority and story points
- `planning/project-state.md` — current sprint scope

### Outputs

- `qa/02-test-cases.md` — 75 test cases, each with ID, story reference, preconditions, steps, expected result, and test type
- `qa/03-rtm.md` — Requirements Traceability Matrix linking every requirement ID to test case IDs

### Behaviour

1. Parse every requirement ID and its acceptance criteria from `requirements.md`.
2. For each criterion, derive one or more test cases covering the happy path, negative paths, and boundary conditions.
3. Assign test case IDs in the format `TC-<DOMAIN>-<NNN>` (e.g., `TC-AUTH-003`, `TC-ADMIN-008`).
4. Classify each test as: **API**, **UI**, **Unit**, or **Manual**.
5. Write the RTM by mapping each requirement ID to the test case IDs that exercise it.

### Tools

- `read_file` — reads requirements.md and existing user stories
- `fs_write` — writes test-cases.md and rtm.md
- `grep_search` — locates specific requirement IDs or acceptance criteria across the spec

### Example: US-001 → 4 Test Cases

User story US-001 covers customer registration (Requirement AUTH-01). The Test Analyst derives:

| Test Case | Type | Scenario |
|-----------|------|----------|
| TC-AUTH-001 | API | Valid registration returns 201 with JWT and user object (no passwordHash) |
| TC-AUTH-002 | API | Duplicate email returns 409 with code EMAIL_EXISTS |
| TC-AUTH-003 | API | Password shorter than 8 chars returns 400 with code VALIDATION_ERROR |
| TC-AUTH-004 | API | Registered user object contains id, firstName, lastName, email, phone, role, createdAt |

Each test case links back to `AUTH-01` in the RTM, so coverage is fully traceable.

---

## Agent 2: Automation Engineer

### Role

The Automation Engineer transforms test cases from `qa/02-test-cases.md` into executable Playwright scripts. It applies the Page Object Model (POM) pattern for all UI tests and uses Playwright's `request` fixture for API tests.

### Trigger

Fires after the Test Analyst produces `qa/02-test-cases.md`. Also invoked when a new page component is added to `frontend/src/pages/` (via the `PostFileSave` hook).

### Inputs

- `qa/02-test-cases.md` — structured test case descriptions
- `frontend/src/pages/**` — React page components to model
- `e2e/pages/` — existing POM classes to extend

### Outputs

- `e2e/pages/*.cjs` — Page Object Model classes (one per domain)
- `e2e/api.spec.cjs` — 38 API tests grouped by domain
- `e2e/smoke.spec.cjs` — 2 critical smoke tests
- `e2e/pom-auth.spec.cjs` — 9 UI auth tests
- `e2e/pom-browse.spec.cjs` — 9 UI browse tests
- `e2e/pom-admin.spec.cjs` — 6 UI admin tests
- `e2e/pom-restaurant.spec.cjs` — 5 UI restaurant tests
- `e2e/pom-rider.spec.cjs` — 3 UI rider tests

### Behaviour

1. Read each test case and identify whether it exercises an API endpoint or a UI page.
2. For UI tests, check whether a POM class already exists for that page; create one if not.
3. Write POM classes using `BasePage` as the superclass, exposing named locators and action methods.
4. Write spec files that import POM classes, never raw `page.locator()` selectors directly in tests.
5. Group tests with `test.describe()` blocks aligned to functional domains.

### Tools

- `read_code` — reads existing POM classes and spec files to avoid duplication
- `fs_write` / `str_replace` — creates or updates POM classes and spec files
- `execute_pwsh` — runs `npx playwright test` to verify scripts execute

### POM Code Example

The `LoginPage` class (in `e2e/pages/LoginPage.cjs`) abstracts the login form. Tests import and use it without knowledge of raw selectors:

```js
// e2e/pages/LoginPage.cjs
'use strict';

const { BasePage } = require('./BasePage.cjs');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.emailInput    = page.getByPlaceholder('you@example.com');
    this.passwordInput = page.getByPlaceholder('••••••••');
    this.submitButton  = page.getByRole('button', { name: /sign in/i });
    this.demoCredentialsBox = page.getByText('Demo credentials');
  }

  async goto() {
    await this.navigate('/login');
  }

  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async loginAs(role) {
    const credentials = {
      admin:      { email: 'admin@foodapp.com',      password: 'Admin@123'      },
      customer:   { email: 'customer1@test.com',     password: 'Customer@123'   },
      restaurant: { email: 'owner@burgerpalace.com', password: 'Restaurant@123' },
      rider:      { email: 'carlos@rider.com',       password: 'Rider@123'      },
    };
    const creds = credentials[role];
    if (!creds) throw new Error(`Unknown role: ${role}`);
    await this.login(creds.email, creds.password);
  }
}

module.exports = { LoginPage };
```

A test using this POM:

```js
// e2e/pom-auth.spec.cjs
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('./pages/LoginPage.cjs');

test('admin login redirects to admin dashboard', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.loginAs('admin');
  await expect(page).toHaveURL('/admin', { timeout: 10000 });
  await expect(page.getByText('Admin Overview')).toBeVisible({ timeout: 5000 });
});
```

The test contains zero raw selectors. All interaction logic lives in the POM.

---

## Agent 3: Test Executor

### Role

The Test Executor runs the full Playwright test suite, captures results, and passes failures to the Defect Reporter. It manages the two Playwright configurations (API mode and UI headed mode) and ensures tests run sequentially to prevent rate-limit errors.

### Trigger

Fires manually (`npx playwright test`) or via the QA pipeline script (`node qa/run-qa-pipeline.cjs`).

### Inputs

- `e2e/**/*.spec.cjs` — all spec files
- `playwright.config.cjs` — UI test configuration
- `playwright.api.config.cjs` — API test configuration
- Running backend (`:5000`) and frontend (`:5173`)

### Outputs

- Playwright HTML report (`playwright-report/index.html`)
- Console pass/fail summary (40 + 29 + 3 tests)
- JSON test results (consumed by Agent 5)
- Failure screenshots and videos (on failure only)

### Behaviour

1. Confirm backend health (`GET /api/health`) before running any tests.
2. Run the API suite first using `playwright.api.config.cjs` (no browser, pure HTTP).
3. Run the UI suites using `playwright.config.cjs` (Chromium, headed, slowMo: 600ms).
4. After all suites complete, generate the HTML report with `npx playwright show-report`.
5. Report the final count (passed / failed / skipped) to the pipeline output.

### Tools

- `execute_pwsh` — runs `npx playwright test` with the correct config flags
- `get_process_output` — reads live test output from background processes
- `control_pwsh_process` — starts the backend and frontend as background processes

### Configuration Highlights

| Setting | playwright.api.config.cjs | playwright.config.cjs |
|---------|--------------------------|----------------------|
| Browser | None (API only) | Chromium (headed) |
| baseURL | http://localhost:5000 | http://localhost:5173 |
| workers | 1 | 1 |
| retries | 0 | 0 |
| slowMo | — | 600ms |
| screenshot | — | on failure |
| video | — | on failure |
| timeout | 30 000ms | 30 000ms |
| use.headless | — | false |

---

## Agent 4: Defect Reporter

### Role

The Defect Reporter converts raw test failures into structured defect entries, investigates root causes by reading the relevant source files, and proposes fixes. It then verifies that the fix resolves the failure before closing the defect.

### Trigger

Fires when a Playwright test reports a failure (exit code ≠ 0) or when the Test Executor hands off a list of failed test IDs.

### Inputs

- Failed test names and error messages from Playwright output
- `backend/src/**/*.js` — source files for root-cause analysis
- `prisma/schema.prisma` — to verify model fields
- `qa/08-defect-report.md` — the defect log to update

### Outputs

- Updated `qa/08-defect-report.md` with new defect entries
- Code fixes applied to backend source files
- Verification run confirming the fix

### Behaviour

1. Extract the failing test name, expected value, and actual value from Playwright output.
2. Trace the failure back to the relevant route → controller → service → middleware.
3. Read the implicated source file(s) and identify the root cause.
4. Classify severity (Critical / High / Medium / Low) using the classification table.
5. Write the defect entry (ID, component, symptom, root cause, fix, verification steps).

### Tools

- `grep_search` — searches source code for the failing function or middleware
- `read_code` — reads service and middleware files
- `str_replace` — applies targeted fixes without overwriting the whole file
- `execute_pwsh` — re-runs the failing test to verify the fix

### Defect Entry Format

| Field | Description |
|-------|-------------|
| ID | Sequential identifier (DEF-001, DEF-002, …) |
| Severity | Critical / High / Medium / Low |
| Status | Open / In Progress / Resolved |
| Component | File path of the broken code |
| Detected By | Test case ID and name |
| Detected Date | ISO date |
| Symptom | What the test observed (HTTP 500, wrong status, etc.) |
| Root Cause | Why the code behaved incorrectly |
| Fix Applied | Code change with before/after snippet |
| Verification | Test case that now passes |

### Severity Classification

| Level | Trigger |
|-------|---------|
| **Critical** | Server will not start; login/register completely unavailable for all roles |
| **High** | An API endpoint returns 5xx; a core user workflow is completely blocked |
| **Medium** | An endpoint returns wrong data or a wrong 4xx code; workaround exists |
| **Low** | Cosmetic issue (wrong error message wording, superfluous field in response) |

**DEF-001** (validate.js) and **DEF-002** (adminService.js) were both rated **High** because they caused API endpoints to return HTTP 500, blocking automated tests and real user workflows.

---

## Agent 5: Quality Dashboard

### Role

The Quality Dashboard aggregates all QA data — test results, defect log, requirement coverage — into a single, up-to-date view for stakeholders. It updates `qa/09-quality-dashboard.md` after every execution.

### Trigger

Fires after the Test Executor completes a full run, or whenever `qa/08-defect-report.md` is updated (via the `PostFileSave` hook that watches `qa/**.md`).

### Inputs

- Playwright JSON results (pass/fail per test)
- `qa/08-defect-report.md` — defect counts
- `qa/03-rtm.md` — requirement coverage percentages
- `qa/02-test-cases.md` — test case count per domain

### Outputs

- `qa/09-quality-dashboard.md` — scorecard, test results table, requirement coverage, defect table, deliverables checklist

### Behaviour

1. Parse Playwright JSON output to count total / passed / failed tests per suite.
2. Count open and resolved defects from `qa/08-defect-report.md`.
3. Compute requirement coverage per domain by cross-referencing the RTM.
4. Update all tables in `qa/09-quality-dashboard.md`.
5. Set the top-level status to ✅ ALL GREEN if pass rate ≥ 95% and open defects = 0.

### Tools

- `read_file` — reads Playwright JSON results and existing dashboard
- `str_replace` — updates individual table cells without rewriting the full file
- `execute_pwsh` — runs `npx playwright test --reporter=json` to get structured output

### Metrics Tracked

| Metric | Source |
|--------|--------|
| Total tests | Playwright JSON `stats.expected` |
| Passed | Playwright JSON `stats.passed` |
| Failed | Playwright JSON `stats.failed` |
| Pass rate | `passed / total × 100` |
| Open defects | Count of `Status: Open` in defect-report.md |
| Resolved defects | Count of `Status: ✅ Resolved` in defect-report.md |
| Requirement coverage % | RTM: requirements with ≥1 passing test / total requirements |
| Deliverables done | Manual count of ✅ rows in deliverables table |

---

## How Kiro Was Used

Kiro is an agentic IDE that enabled **spec-driven development** — a workflow where requirements, design, and tasks are written first as structured spec files, and the AI then implements the code from those specs. The pipeline for FoodDash was:

```
  requirements.md ──► design.md ──► tasks.md ──► implementation ──► QA
       (what)           (how)       (steps)         (code)         (tests)
```

1. **requirements.md** — Written first. Each requirement has an ID, a user story, a priority, and EARS-formatted acceptance criteria. This file is the single source of truth for all test cases.

2. **design.md** — Kiro's design agent read requirements.md and produced the architecture document: service layer, Prisma schema, API routes, React component tree, and authentication flow.

3. **tasks.md** — Kiro's scrum master agent broke design.md into ordered implementation tasks, each referencing requirement IDs. The `project-state.md` tracked task completion.

4. **Implementation** — Kiro's developer agent implemented each task: Express routes, controllers, services, Prisma queries, React pages, and contexts. ESLint and the Prisma schema were always consulted before writing.

5. **QA** — The Test Analyst agent read requirements.md to produce test cases. The Automation Engineer wrote Playwright POM scripts. The Test Executor ran them. The Defect Reporter investigated failures and applied fixes. The Dashboard agent summarised results.

The key advantage is **traceability**: every test case links to a requirement ID, every requirement ID was derived from a user story, and every task links back to the same requirement IDs. Nothing was implemented without a requirement, and nothing was tested without a test case.

---

## Kiro Hooks

Kiro's hook system fires automation on file-system events, keeping code quality gates always active. The seven hooks in `.kiro/hooks/` are:

| Hook File | Trigger | Matcher | Action |
|-----------|---------|---------|--------|
| `session-recovery.json` | `SessionStart` | — | Reads `planning/project-state.md` and reports in-progress / completed task counts to the new session context |
| `test-on-save.json` | `PostFileSave` | `backend/(src\|tests)/.*\.js$` | Runs Jest on the saved backend file to catch regressions immediately |
| `lint-on-save.json` | `PostFileSave` | `backend/src/.*\.js$` and `frontend/src/.*\.(js\|jsx)$` | Runs ESLint (`--max-warnings=0`) on the saved file; blocks commit if errors found |
| `schema-sync.json` | `PostFileSave` | `backend/prisma/schema\.prisma$` | Prompts the agent to run `prisma migrate dev` and `prisma generate` after a schema change |
| `secret-guard.json` | `PostFileSave` | `\.(js\|jsx\|json\|env\|yaml\|sh\|bat)$` | Scans the saved file for hardcoded passwords, JWT secrets, and DB connection strings; exits with code 2 (blocking) if found |
| `task-complete.json` | `PostFileSave` | `planning/project-state\.md$` | When a task is moved to Completed, the agent verifies the Definition of Done checklist (tests, coverage, ESLint, health check) |
| `stop-check.json` | `Stop` | — | On session end, writes a summary of incomplete tasks and modified files to `project-state.md` so the next session can resume without context loss |

---

## MCP Integration

Kiro uses the **Model Context Protocol (MCP)** to give AI agents structured, type-safe access to workspace tools. Rather than allowing the agent to generate arbitrary shell commands, MCP exposes a catalogue of named tools — `read_file`, `str_replace`, `execute_pwsh`, `grep_search`, `fs_write`, and others — each with a JSON schema that the agent must conform to.

For FoodDash this meant:

- **File reads** are always via `read_file` or `read_code`, never `cat` — which keeps output structured and within token limits.
- **File writes** are via `fs_write` or `str_replace` — targeted edits instead of full rewrites.
- **Shell execution** is via `execute_pwsh`, whose output is captured and returned to the agent rather than streamed unparsed.
- **Search** is via `grep_search` (regex over workspace files) — faster and safer than spawning a shell grep.

MCP also enforces the permission model: the `secret-guard` hook can exit code 2 to **block** a tool call before it executes, preventing the agent from accidentally writing a file that contains a hardcoded secret.
