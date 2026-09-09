# StartupOS Architectural Overview

This document describes the technical architecture, software models, authentication, error handling, and services of the **StartupOS MVP**.

---

## 1. System Request Lifecycle

Every user action on the client flows through a structured, multi-layered pipeline:

```text
    [Frontend (React + Redux)]
                │
                ▼ (HTTP REST Calls via Centralized Axios Client)
      [API Layer (Axios Interceptors)]
                │
                ▼ (Protected routes secured by JWT validation)
     [Express Routes (Router bindings)]
                │
                ▼ (Input schema validators enforce contract specs)
     [Controllers (Extract parameters and invoke services)]
                │
                ▼ (Business logic, calculations, metrics logic)
    [Services (Health computations & validation checks)]
                │
                ▼ (Data assertions, indexes, validation)
    [Mongoose Models (Schema schema assertions)]
                │
                ▼ (Data persistence)
           [MongoDB Atlas]
```

### Request Lifecycle Layers:
1. **Frontend (React + Redux)**: Renders the white-slate responsive layout. Emits async thunks via Redux Toolkit to trigger API calls.
2. **API Layer (Axios Interceptors)**: Automatically injects the JWT authentication header (`Authorization: Bearer <token>`) and normalizes backend response outputs.
3. **Express Routes**: Catches incoming endpoints (prefixed with `/api/v1`) and directs them through appropriate middleware guards.
4. **Controllers**: Extracts requests parameter values (`req.params`, `req.body`, `req.user`), checks schema validations, and invokes service engines.
5. **Services**: Executes business calculations (such as calculating the startup's health score or verifying Google OAuth client signatures).
6. **Mongoose Models**: Enforces strict Mongoose schemas and data types before committing changes.
7. **MongoDB**: Secure cloud persistence layer hosted on a MongoDB Atlas cluster.

---

## 2. Authentication & Authorization

### Authentication:
* **Standard Credentials**: Standard registration and login routes hash user passwords using `bcryptjs` (10 salt rounds) and issue signed JSON Web Tokens (JWT) upon successful authentication.
* **Google Identity Services (OAuth 2.0)**:
  * The frontend loads Google's async client library script, rendering a Google sign-in button.
  * Once authenticated, Google returns a secure ID Token credentials credential.
  * The frontend posts this token to the backend `/auth/google` route.
  * The backend verifies the credential's signature, audience, and email verification status using official `google-auth-library` (`OAuth2Client.verifyIdToken`).
  * On validation, the user details are extracted to find or create an account, generating a native session JWT.

### Authorization (Role-Based Access Control):
* Each user has a specific role inside a startup, mapped via the `StartupMember` schema:
  * `OWNER`: Full permissions, including workspace deletion.
  * `ADMIN`: Can edit details, add tasks, validate ideas. Cannot delete the workspace.
  * `MEMBER`: Can create and edit tasks/ideas. Cannot update general settings.
  * `VIEWER`: Read-only access to all dashboards.
* Middleware guards intercept write routes (e.g. `PATCH`, `DELETE`) to ensure the requesting user's `userId` matches the necessary authorization level.

---

## 3. Database Relationships

The database utilizes relational references (MongoDB ObjectIDs) mapped through Mongoose schemas:

```text
      [User] ──(1)
        │
       (Many)
        ▼
  [StartupMember]
        ▲
       (Many)
        │
      [Startup] ──(1) ───(Many)───► [Idea]
        │
       (1) ───(Many)───► [Milestone]
        │                     ▲
       (Many)                (1)
        ▼                     │
      [Task] ─────────────────┘
```

* **User $\leftrightarrow$ Startup**: Mapped via `StartupMember` (combining `userId`, `startupId`, and a permission `role`). This permits a single user to join multiple startups.
* **Startup $\leftrightarrow$ Entities**: `Idea`, `Task`, and `Milestone` schemas contain a `startupId` reference, grouping entities by workspace.
* **Task $\leftrightarrow$ Milestone**: A `Task` document can optionally hold a `milestoneId` referencing its parent milestone, allowing completion metrics to aggregate.

---

## 4. Startup Health Score Calculation
Startup health is dynamically calculated inside [`startupHealthService.ts`](../backend/src/services/startupHealthService.ts) using the following weighted dimensions:

$$\text{Health Score} = (\text{Task Completion} \times 30\%) + (\text{Milestone Progress} \times 25\%) + (\text{Idea Validation} \times 20\%) + (\text{KPI Score} \times 15\%) + (\text{Team Activity} \times 10\%)$$

* **Task Completion (30%)**: Calculates completed tasks divided by total tasks.
* **Milestone Progress (25%)**: Aggregates and averages the progress of all milestones (progress derived from linked tasks: `completed / total * 100`).
* **Idea Validation (20%)**: Calculates validated ideas divided by total ideas in the Idea Lab.
* **KPI Score (15%)**: Assesses profile completion points in the workspace settings (30 base points upon workspace creation, +15 for tagline, +15 for description, +15 for industry, +15 for website, and +10 for team size, totaling up to a 100-point raw score).
* **Team Activity (10%)**: Baseline activity metrics.
* **Graceful Fallbacks**: If there are 0 tasks, milestones, or ideas, the service falls back to a perfect score (100) for that category rather than displaying `NaN` or a zero score.

---

## 5. API Response Structure
The platform enforces a standardized envelope response schema for consistent error handling on the client:

### Success Response:
```json
{
  "success": true,
  "data": {
    "token": "jwt_session_token_here",
    "user": {
      "id": "60d0fe4f5311236168a109ca",
      "email": "founder@startupos.dev"
    }
  }
}
```

### Error Response:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Enter a valid email address" }
    ]
  }
}
```

---

## 6. Centralized Error Handling

Error execution flow is managed through custom error subclasses extending the native JS `Error` object:

1. **`BadRequestError`**: Returns a `400` status for validation errors or malformed payloads.
2. **`UnauthorizedError`**: Returns a `401` status for invalid or expired credentials.
3. **`ForbiddenError`**: Returns a `403` status when permissions are insufficient.
4. **`NotFoundError`**: Returns a `404` status for missing resource items.
5. **`InternalServerError`**: Returns a `500` status for unhandled runtime exceptions.

A centralized Express error middleware captures all thrown exceptions during request execution, sanitizes error logs to protect backend implementation details, and formats standard JSON error payloads for the frontend client.
