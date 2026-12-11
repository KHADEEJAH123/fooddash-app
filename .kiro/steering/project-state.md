---
inclusion: always
---

# Project State Steering

## Purpose

This steering file instructs AI agents to always check and update project state before and after completing any task.

## Rules for All Agents

### Before Starting Any Task

1. Read `planning/project-state.md` to understand current progress
2. Confirm the task you are about to implement is listed as "Not Started" or "In Progress"
3. Update the task status to "In Progress" in `planning/project-state.md`
4. Check "Blocked Items" — if your task is blocked, report the blocker and stop

### After Completing Any Task

1. Update the task status to "Completed" in `planning/project-state.md`
2. Move the task from "In Progress" to "Completed Tasks" section
3. If the task was an approval-gated milestone, add an entry to `planning/approval-log.md`
4. Summarize what was implemented in the "Completed Tasks" section

### Updating Project State Format

When completing a task, add to the Completed Tasks section:

```markdown
#### Task N.M: <Task Title>
- **Completed:** YYYY-MM-DD
- **Files changed:** <list key files>
- **Requirements satisfied:** <REQ-IDs>
- **Tests added:** <yes/no, brief description>
- **Notes:** <any important notes>
```

### Blocked Item Format

If a task becomes blocked, add to Blocked Items:

```markdown
#### Blocked: Task N.M — <Title>
- **Reason:** <explanation>
- **Blocking dependency:** <what needs to happen first>
- **Reported:** YYYY-MM-DD
```

## Current State File Location

`planning/project-state.md` — always use the absolute path `D:\kiro\planning\project-state.md`

## State Transitions

```
Not Started → In Progress → Completed
Not Started → Blocked → In Progress → Completed
```

No task may be marked "Completed" without passing tests and updated coverage.
