# StartupOS MVP Walkthrough

This walkthrough details the setup, architecture, and feature workflows available in the **StartupOS MVP**.

---

## 1. Architectural Highlights

StartupOS is built with an Express + TypeScript + MongoDB backend and a React 19 + TypeScript + Vite + Redux Toolkit frontend.

### Authentication & Authorization
- **JWT & Google OAuth 2.0**: Secure authentication supporting traditional credentials and Google Identity Services with strict audience validation.
- **RBAC**: Multi-tenant workspace memberships (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`) enforced at the route and service level.
- **Rate Limiting**: Granular rate limiters for authentication mutation endpoints and session-read routes.

### Workspace Engine & Health Score
- **Dynamic Health Scoring**: Real-time aggregated score (0–100) calculated from task completions (30%), milestone progress (25%), idea validations (20%), profile completeness KPIs (15%), and team activity (10%).
- **Optimized Queries**: Dashboard status counters and milestone progress are computed using high-performance MongoDB `$group` aggregations.

---

## 2. Core Workflows

1. **Onboarding & Workspace Management**:
   - Register a founder account or sign in with Google.
   - Create workspaces with industry, team size, stage, and company details.
   - Switch between workspaces seamlessly from the top navigation bar.

2. **Dashboard Overview**:
   - High-level health score breakdown, task status distributions, and idea validation metrics.
   - Quick action shortcuts to create ideas, tasks, or milestones.

3. **Idea Lab (`/ideas`)**:
   - Kanban board categorized across `RAW`, `VALIDATING`, `VALIDATED`, and `REJECTED`.
   - 5-stage progressive validation checklist with bidirectional dependency cascading.

4. **Task Management (`/tasks`)**:
   - Kanban task board across `BACKLOG`, `TODO`, `IN_PROGRESS`, and `DONE`.
   - Workspace-scoped task assignments, priorities, due dates, and milestone associations.

5. **Roadmap & Milestones (`/roadmap`)**:
   - Timeline of startup milestones with automatically computed completion percentages derived from linked tasks.
   - Fully keyboard-accessible cards and modal drawers.

---

## 3. Development & Verification

### Running the Services
```bash
# In backend/
npm install
npm run dev

# In another terminal for initial seed data
cd backend
npm run seed

# In frontend/
npm install
npm run dev
```

### Running Automated Checks
```bash
# Backend test suite (Vitest)
cd backend
npm test

# Frontend lint and build verification
cd frontend
npm run lint
npm run build
```
