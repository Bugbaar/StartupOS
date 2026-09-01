# StartupOS REST API Documentation

All API requests must point to the base URL: `http://localhost:5000/api/v1`

---

## Response Structure

### Success
```json
{
  "success": true,
  "data": { ... }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation error occurred",
    "details": [
      { "field": "email", "message": "Valid email is required" }
    ]
  }
}
```

---

## Authentication Endpoints

### 1. Register User
- **Endpoint:** `POST /auth/register`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword",
    "firstName": "John",
    "lastName": "Doe"
  }
  ```
- **Response status:** `201 Created`


### 2. Login User
- **Endpoint:** `POST /auth/login`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword"
  }
  ```
- **Response status:** `200 OK`

### 3. Get Session Profile
- **Endpoint:** `GET /auth/me`
- **Headers:** `Authorization: Bearer <token>`
- **Response status:** `200 OK`

---

## Startup Endpoints

### 1. Create Startup Workspace
- **Endpoint:** `POST /startups`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "name": "My Startup",
    "tagline": "Next-gen tech",
    "description": "Building stuff",
    "industry": "Software",
    "stage": "IDEA",
    "website": "https://example.com",
    "teamSize": 2
  }
  ```

### 2. List User's Startups
- **Endpoint:** `GET /startups`
- **Headers:** `Authorization: Bearer <token>`

### 3. Update Startup Settings
- **Endpoint:** `PATCH /startups/:id`
- **Headers:** `Authorization: Bearer <token>`

### 4. Delete Startup
- **Endpoint:** `DELETE /startups/:id`
- **Headers:** `Authorization: Bearer <token>`
- **Requirement:** User role must be OWNER.

---

## Idea Endpoints

### 1. Create Idea
- **Endpoint:** `POST /startups/:startupId/ideas`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "title": "Dog walker marketplace",
    "description": "Uber for dogs",
    "problem": "Busy schedule",
    "targetCustomer": "Dog owners",
    "solution": "App",
    "priority": "MEDIUM"
  }
  ```

### 2. List Ideas
- **Endpoint:** `GET /startups/:startupId/ideas`

### 3. Update Idea
- **Endpoint:** `PATCH /ideas/:id`
- **Body:** Supports updating `status`, `validationScore`, and checklist fields.

---

## Task Endpoints

### 1. Create Task
- **Endpoint:** `POST /startups/:startupId/tasks`
- **Body:**
  ```json
  {
    "title": "Perform user surveys",
    "description": "Interview 5 people",
    "status": "TODO",
    "priority": "HIGH",
    "assignee": "Alex",
    "dueDate": "2026-09-10",
    "milestoneId": "651a2f..."
  }
  ```

### 2. Update Task
- **Endpoint:** `PATCH /tasks/:id`

---

## Milestone Endpoints

### 1. Create Milestone
- **Endpoint:** `POST /startups/:startupId/milestones`

### 2. List Milestones
- **Endpoint:** `GET /startups/:startupId/milestones`
  - Returns milestones with computed `progress` percentage and linked tasks status metrics.

---

## Dashboard Endpoint

### 1. Get Aggregated Dashboard
- **Endpoint:** `GET /startups/:startupId/dashboard`
- **Headers:** `Authorization: Bearer <token>`
- **Response Payload:**
  ```json
  {
    "success": true,
    "data": {
      "healthScore": 78,
      "activeTasks": 12,
      "ideasCount": 8,
      "validatingIdeas": 3,
      "milestones": { "total": 5, "completed": 2 },
      "recentTasks": [...],
      "recentIdeas": [...],
      "upcomingMilestones": [...]
    }
  }
  ```
