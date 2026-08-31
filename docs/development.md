# Local Development Setup Guide

Follow these instructions to run the **StartupOS** services locally.

## Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- MongoDB instance running locally on `mongodb://127.0.0.1:27017`

---

## 1. Run the Backend API

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Verify dependencies are installed:
   ```bash
   npm install
   ```
3. Copy environment configuration and configure values:
   ```bash
   cp .env.example .env
   ```
4. Boot up the server in development mode:
   ```bash
   npm run dev
   ```
   The backend API will start running on [http://localhost:5000](http://localhost:5000).

---

## 2. Run the Frontend App

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Verify dependencies are installed:
   ```bash
   npm install
   ```
3. Copy environment configuration and check target API URL:
   ```bash
   # Create a .env file with:
   VITE_API_URL=http://localhost:5000/api/v1
   ```
4. Launch the local dev server:
   ```bash
   npm run dev
   ```
   The single-page application will be running on [http://localhost:5173](http://localhost:5173).

---

## 3. Run Automated Tests

StartupOS uses Vitest for testing both backend endpoints and frontend slices:

- **Backend Tests:**
  ```bash
  cd backend
  npm run test
  ```
- **Frontend Tests:**
  ```bash
  cd frontend
  npm run test
  ```
