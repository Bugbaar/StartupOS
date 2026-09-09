# StartupOS — Frontend

This is the React + TypeScript + Vite frontend client for **StartupOS**, an open-source operating system for early-stage founders and startup teams.

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm (v9+)
- Backend API running locally on [http://localhost:5000](http://localhost:5000)

### Installation
```bash
npm install
```

### Environment Configuration
Create a `.env` or `.env.local` file in the `frontend` root directory:
```bash
# Backend API base endpoint
VITE_API_URL=http://localhost:5000/api/v1

# Optional: Google OAuth Client ID for Google Identity Services sign-in
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

> [!NOTE]
> If `VITE_GOOGLE_CLIENT_ID` is omitted, email/password authentication remains fully functional and the Google Sign-In button will be disabled cleanly.

### Development Server
```bash
npm run dev
```
The application will launch on [http://localhost:5173](http://localhost:5173).

### Linting & Typecheck
```bash
npm run lint
```

### Production Build
```bash
npm run build
```
Build output will be bundled into `dist/`. You can preview the production bundle locally with:
```bash
npm run preview
```
