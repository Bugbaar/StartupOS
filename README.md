# 🚀 StartupOS

> **Open-source operating system for early-stage founders, startups, and innovation teams.**

StartupOS is an open-source platform designed to help founders build, launch, manage, and scale startups from idea to execution. It replaces separate tools for ideas, tasks, roadmaps, and progress with one unified workspace.

This contribution implements a functional MVP focused on the core founder workflow: **Idea → Plan → Execute → Measure**.

---

## What it is
StartupOS MVP is a centralized company management workspace. It connects raw product validation with operational sprints, allowing founders to organize milestones and track overall business velocity in one unified application.

---

## ✨ Current MVP Features
* **🔑 Secure Authentication**: Traditional email/password authorization with JWT alongside full Google OAuth 2.0 Identity verification.
* **📊 Operational Dashboard**: Real-time progress monitoring featuring custom interactive SVG charts and dynamically calculated health indexes.
* **💡 Idea Lab**: A Kanban board mapping product status (`RAW` → `VALIDATING` → `VALIDATED` → `REJECTED`) complete with validation checklists and prioritization scores.
* **📋 Task Boards**: An execution Kanban board (`BACKLOG` → `TODO` → `IN_PROGRESS` → `DONE`) linked to milestones, assignees, and calendar timelines.
* **🗺 Milestones Roadmap**: A timeline board tracking milestones progress computed automatically from linked sprint tasks.
* **🎨 White Minimalist Layout**: Responsive sidebars and navbar headers optimized for Desktop, Tablet, and Mobile viewport displays.

---

## 📸 Screenshots

### Branded Flat Logo
![StartupOS Flat Logo](./docs/screenshots/logo.jpg)

*(Architecture specifications and user workflows are detailed in the [Architecture Guide](./docs/architecture.md))*

---

## 🏗 Architecture
Refer to the complete technical document inside [docs/architecture.md](./docs/architecture.md) for details on request lifecycles, database schemas, authorization guards, and custom Express error class handlers.

```text
[Web Client (Vite + React)] ──(Axios HTTP / HTTPS)──► [API Layer (Express Routes)] ──► [Controllers] ──► [Services] ──► [Mongoose Models] ──► [MongoDB Atlas]
```

---

## 🛠 Tech Stack
* **Frontend**: React.js (v19), TypeScript, Tailwind CSS v3, Redux Toolkit, React Router, Axios, Lucide React
* **Backend**: Node.js, Express.js, TypeScript
* **Database**: MongoDB, Mongoose
* **Testing**: Vitest (Unit validation suite)

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18 or higher)
* Active MongoDB Atlas cluster or local database instance running

### 1. Backend Setup
```bash
cd backend
npm install
# Set up your environment variables inside backend/.env
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
# Set up your environment variables inside frontend/.env
npm run dev
```

### Database Seeding
A seed script engine is available to populate local cluster environments with realistic mock workspaces, tasks, milestones, and ideas. Run this in a **separate terminal window** while your development server is running:
```bash
cd backend
npm run seed
```

---

## ⚙ Environment Variables

Create your own `.env` configuration files in both packages.

### Backend (`backend/.env`)
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/database
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

---

## 🧪 Testing
Automated testing is powered by **Vitest**:

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Builds
Verify production compiles:
```bash
cd frontend
npm run build
```

---

## 📁 Project Structure
```text
StartupOS/
├── backend/                 # Express API server (Node, TS, MongoDB)
├── frontend/                # Single Page Client App (React, TS, Vite)
├── docs/                    # Architecture, API overview, & specifications
└── README.md
```

---

## 🔌 API Overview
Brief list of core routes (refer to [docs/api.md](./docs/api.md) for full specs):

* **Auth**:
  * `POST /api/v1/auth/register` - Create email password account
  * `POST /api/v1/auth/login` - Verify credentials
  * `POST /api/v1/auth/google` - Verify Google Client Tokens
* **Dashboard**:
  * `GET /api/v1/startups/:startupId/dashboard` - Retrieve computed telemetry
* **Workspaces**:
  * `POST /api/v1/startups` - Create workspace
  * `GET /api/v1/startups` - Fetch workspace lists

---

## 📚 Documentation
Technical guides are kept inside the `docs/` folder:
- [Software Requirements Specification (SRS)](./docs/SRS.md)
- [Technical Architecture Details](./docs/architecture.md)
- [REST API Endpoint References](./docs/api.md)
- [Setup & Development Guide](./docs/development.md)

---

## 🤝 Contributing
Refer to [docs/development.md](./docs/development.md) for details on code styles and submission flows.

---

## 🗺 Future Roadmap
Future extensions to build out the full StartupOS vision include:
- **👥 Team Management**: Co-founders directory, user permissions (Owner, Admin, Member, Viewer).
- **💰 Fundraising Hub**: Investor pipeline tracker and cap table calculators.
- **📢 Marketing Hub**: Launch planning calendars and Stripe telemetry.
- **🤝 Founder Network**: Connect with co-founders and local startup communities.
- **📚 Knowledge Base**: Document repositories and founder playbooks.
- **📊 Advanced Analytics**: Integrations with telemetry APIs.
- **💬 Real-time Collaboration**: In-app comments and notifications.
