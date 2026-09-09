# StartupOS — Software Requirements Specification (SRS)

**Repository:** Bugbaar/StartupOS
**Deadline:** MVP working product by Sept 1
**Branch:** `feat/startup-workspace`

---

## 1. Project Overview

**Product Name:** StartupOS

**Purpose:** StartupOS is an open-source operating system for early-stage founders and startup teams — a unified workspace to manage startup ideas, execution, roadmap, and business health.

**Scope for this build:** A high-quality, production-style MVP — not the full long-term vision.

**MVP Includes:**
- Authentication
- Startup Workspace
- Startup Dashboard
- Idea Lab
- Project/Task Management
- Roadmap & Milestones
- Startup Health Score
- Basic team/workspace architecture
- Responsive premium UI
- Proper API/backend architecture
- Documentation, tests, validation

---

## 2. Product Vision

StartupOS answers one question for a founder:

> "What is happening with my startup, what should I work on next, and how healthy is my startup?"

It replaces separate tools for ideas, tasks, roadmaps, and progress with one connected workspace.

---

## 3. Target Users

**Primary — Founder:** creates a workspace, captures and validates ideas, converts ideas into execution, manages tasks and milestones, monitors startup health.

**Future (architecture-ready, not built now):** co-founders, employees, mentors, investors, advisors, startup communities.

---

## 4. Product Principles

| Principle | Rule |
|---|---|
| Real Data | No hardcoded dashboard data — everything comes from the DB |
| Server-authoritative | Backend owns business logic and authorization, never trust frontend |
| Modular | Structure allows future modules without rewrites |
| Responsive | Desktop, laptop, tablet, mobile |
| Premium UX | Feels like modern SaaS, not a CRUD admin template |
| Accessible | Semantic HTML, keyboard nav, labels, contrast, empty/loading/error states |

---

## 5. Technology Stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS, Redux Toolkit, React Router, Axios, Lucide React

**Backend:** Node.js, Express.js, TypeScript

**Database:** MongoDB, Mongoose

**Auth:** JWT, bcrypt/bcryptjs password hashing

**Real-time:** Not required for MVP — structure code so Socket.IO can be added later

**Dev tooling:** ESLint, Prettier, Git/GitHub

**Testing:** Frontend — Vitest + React Testing Library. Backend — Jest/Vitest + Supertest

---

## 6. High-Level Architecture

```text
StartupOS
   │
   ├── Frontend (React + TS + Redux Toolkit + Axios)
   │
   └── Backend (Express + TS)
          │
       REST APIs → Controllers → Services → Models → MongoDB
```

---

## 7. Repository Structure

```text
StartupOS/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/{ui, layout, dashboard, ideas, tasks, roadmap, startup}/
│       ├── features/{auth, startup, ideas, tasks, milestones, dashboard}/
│       ├── pages/{auth/, DashboardPage, IdeasPage, TasksPage, RoadmapPage, StartupSettingsPage, NotFoundPage}
│       ├── services/api/
│       ├── store/
│       ├── hooks/
│       ├── routes/
│       ├── types/
│       ├── utils/
│       ├── App.tsx
│       └── main.tsx
│
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       ├── validators/
│       ├── types/
│       ├── app.ts
│       └── server.ts
│
├── docs/{architecture.md, api.md, development.md}
├── .github/workflows/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## 8. Design System

**Direction:** Minimal, premium, spacious, professional, founder-focused — inspired by Linear, Notion, Vercel, Stripe (do not copy any of them directly).

**Colors (CSS variables/design tokens):**

| Token | Hex |
|---|---|
| Background | `#F8FAFC` |
| Surface | `#FFFFFF` |
| Primary | `#6366F1` |
| Primary Hover | `#4F46E5` |
| Text | `#0F172A` |
| Secondary Text | `#64748B` |
| Border | `#E2E8F0` |
| Success | `#10B981` |
| Warning | `#F59E0B` |
| Danger | `#EF4444` |
| Info | `#3B82F6` |

Use status colors only when they carry meaning.

**Typography:** Inter
- Page Title: 30–32px / 600
- Section Title: 18–20px / 600
- Body: 14–16px
- Secondary: 13–14px
- Labels: 12–13px

**Spacing scale:** 4, 8, 12, 16, 24, 32, 48 (px)

**Layout:** Sidebar 240–260px, main content `max-width: 1440px`, `margin: auto`, padding 24–32px.

---

## 9. Navigation & Routes

```text
/login
/register
/app
/app/dashboard
/app/ideas
/app/ideas/:id
/app/tasks
/app/roadmap
/app/settings/startup
```

- Unauthenticated → redirect to `/login`
- Authenticated → redirect to `/app/dashboard`

**Sidebar sections:** Workspace (Overview, Ideas, Tasks, Roadmap, Analytics*), Company (Team*), Resources (Knowledge Base*), Settings. (*Non-MVP items shown disabled/"coming soon" or omitted.)

**Top bar:** Search, Notifications, User menu, Workspace switcher.

---

## 10. Core Flows

**First-time user:** Register → Create Startup → Startup Details → Dashboard

**Dashboard UX flow:** Login → Startup selection → Dashboard → Health → Tasks → Ideas → Milestones → Action

**Idea workflow:** Create → RAW → VALIDATING → Validation Checklist → VALIDATED → Convert to execution (or → REJECTED at any pre-validated stage)

**Task workflow:** BACKLOG → TODO → IN_PROGRESS → DONE

**Milestone workflow:** PLANNED → IN_PROGRESS → COMPLETED (or → AT_RISK)

---

## 11. Domain Model

```text
User
 └── StartupMember
        └── Startup
            ├── Ideas
            ├── Tasks
            └── Milestones
```

**Startup:** name, tagline, description, industry, stage (`IDEA | PRE_SEED | SEED | EARLY_STAGE | GROWTH`), website, teamSize

**Idea:** id, startupId, title, description, problem, targetCustomer, solution, industry, status (`RAW | VALIDATING | VALIDATED | REJECTED`), priority (`LOW | MEDIUM | HIGH`), validationScore, validationNotes, createdBy, timestamps

**Task:** id, startupId, title, description, status (`BACKLOG | TODO | IN_PROGRESS | DONE`), priority (`LOW | MEDIUM | HIGH | URGENT`), assignee, dueDate, milestoneId, createdBy, timestamps

**Milestone:** id, startupId, title, description, status (`PLANNED | IN_PROGRESS | COMPLETED | AT_RISK`), startDate, dueDate, createdBy, timestamps (progress derived from linked tasks: `completed / total × 100`)

**Team roles:** OWNER, ADMIN, MEMBER, VIEWER — enforced server-side even if UI only exposes owner actions in MVP.

---

## 12. API Design

Standard response shape:

```json
// success
{ "success": true, "data": {} }

// error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid request", "details": [] } }
```

**Auth**
```http
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/auth/me
```

**Startups**
```http
POST   /api/v1/startups
GET    /api/v1/startups
GET    /api/v1/startups/:id
PATCH  /api/v1/startups/:id
DELETE /api/v1/startups/:id
```

**Ideas**
```http
POST   /api/v1/startups/:startupId/ideas
GET    /api/v1/startups/:startupId/ideas
GET    /api/v1/ideas/:id
PATCH  /api/v1/ideas/:id
DELETE /api/v1/ideas/:id
```

**Tasks**
```http
POST   /api/v1/startups/:startupId/tasks
GET    /api/v1/startups/:startupId/tasks
GET    /api/v1/tasks/:id
PATCH  /api/v1/tasks/:id
DELETE /api/v1/tasks/:id
```

**Milestones**
```http
POST   /api/v1/startups/:startupId/milestones
GET    /api/v1/startups/:startupId/milestones
GET    /api/v1/milestones/:id
PATCH  /api/v1/milestones/:id
DELETE /api/v1/milestones/:id
```

**Dashboard (aggregated)**
```http
GET /api/v1/startups/:startupId/dashboard
```
```json
{
  "healthScore": 78,
  "activeTasks": 12,
  "ideasCount": 8,
  "validatingIdeas": 3,
  "milestones": { "total": 5, "completed": 2 },
  "recentTasks": [],
  "recentIdeas": [],
  "upcomingMilestones": []
}
```
All values calculated server-side from real DB records — never hardcoded.

---

## 13. Startup Health Score

Implemented as a dedicated backend service (`startupHealthService.ts`), documented in `docs/architecture.md`.

```text
Health Score =
    Task Completion Score      × 30%
  + Milestone Progress Score   × 25%
  + Idea Validation Score      × 20%
  + KPI/Growth Score           × 15%
  + Team Activity Score        × 10%
```

- Task Completion = completed tasks / total tasks × 100
- Idea Validation = validated ideas / total ideas × 100
- Milestone Score = completed milestone progress
- KPI/Growth Score = profile completion score (30 base points upon workspace creation, +15 for tagline, +15 for description, +15 for industry, +15 for website, and +10 for team size, totaling up to a 100-point raw score, contributing 15% to total health score)
- Team Activity Score = team activity metric (100 baseline in MVP)
- Graceful fallbacks: If there are 0 tasks, milestones, or ideas, the service defaults to 100 for that category.

**Bands:** 0–39 Critical · 40–59 Needs Attention · 60–79 Good · 80–100 Excellent

---

## 14. Key Pages (behavioral spec)

**Dashboard** — priority order: startup identity → health score → KPIs (health, active tasks, ideas, milestones) → progress chart → recent tasks → recent ideas. Founder should grasp startup state in 5–10 seconds. If no progress history exists, show an empty state ("Progress history will appear as your startup activity grows") — never fabricate a chart.

**Idea Lab** (`/ideas`) — Kanban by status (RAW / VALIDATING / VALIDATED / REJECTED). Idea detail view shows problem, target customer, solution, validation checklist, validation score.

**Tasks** (`/tasks`) — Kanban by status (BACKLOG / TODO / IN_PROGRESS / DONE), filters (All / My Tasks / Due Soon). Cards support edit, delete, status change, priority change, assignment, due date. Drag-and-drop only if reliable — don't sacrifice reliability for polish.

**Roadmap** (`/roadmap`) — milestone list with computed progress bars and due dates.

**Startup Settings** (`/settings/startup`) — edit name, tagline, description, industry, stage, website, team size, with validation.

---

## 15. UI States (mandatory across the app)

- **Loading:** skeleton UI, never a bare "Loading..." text
- **Empty:** meaningful copy + primary action (never "No data found." alone)
- **Error:** clear message + "Try again" action
- **Toasts** for create/update/delete actions and login errors (no raw `alert()`)
- **Modals:** close on X and Escape, disable submit while saving, show inline validation errors

**Reusable UI components:** Button, Input, Textarea, Select, Modal, Drawer, Card, Badge, Avatar, Dropdown, Tabs, Skeleton, EmptyState, ErrorState, ProgressBar, ConfirmDialog, Toast.

---

## 16. Responsive Behavior

- **Desktop:** sidebar visible
- **Tablet:** sidebar collapses
- **Mobile:** sidebar becomes a drawer; dashboard cards go to 1–2 columns; Kanban scrolls horizontally instead of breaking layout

Dark mode: post-MVP, token-driven if added.

---

## 17. Security Requirements

- Password hashing (bcrypt)
- JWT authentication + protected routes + authorization middleware
- Server-side input validation on every request (required fields, string length, enums, IDs, dates, email, password)
- CORS configuration
- No secrets in source/Git; `.env.example` provided, `.env` gitignored
- Centralized Express error handling with sanitized error output

**Env vars:**

```bash
# backend
PORT=5000
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# frontend
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 18. Code Quality Rules

- TypeScript strict mode
- ESLint + Prettier enforced
- Meaningful names — never `Component.tsx`, `utils2.ts`, `helperFinal.ts`, `test123.ts`
- Small, focused components; no giant components or deep prop drilling
- Backend: controllers / services / models / routes / validators kept separate
- Frontend: Redux Toolkit slices kept per feature (auth, startup, ideas, tasks, milestones, dashboard) — no giant single slice
- Centralized Axios client (base URL, auth headers, error normalization) — never duplicate Axios config
