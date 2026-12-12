# API Contracts: Gamified Personal Productivity App

**Feature**: Gamified Personal Productivity App (`001-gamified-productivity-app`)

## Authentication Endpoints

### Register User
- **Endpoint**: `POST /api/auth/register`
- **Request Body**:
  ```json
  {
    "username": "student_pro",
    "email": "student@example.com",
    "password": "securePassword123"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "token": "jwt_token_string",
    "user": {
      "id": 1,
      "username": "student_pro",
      "email": "student@example.com",
      "total_points": 0,
      "current_level": 1
    }
  }
  ```

### Login User
- **Endpoint**: `POST /api/auth/login`
- **Request Body**:
  ```json
  {
    "email": "student@example.com",
    "password": "securePassword123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "token": "jwt_token_string",
    "user": {
      "id": 1,
      "username": "student_pro",
      "email": "student@example.com",
      "total_points": 50,
      "current_level": 1
    }
  }
  ```

---

## Task Management Endpoints

### Get Tasks
- **Endpoint**: `GET /api/tasks`
- **Headers**: `Authorization: Bearer <token>`
- **Query Parameters**: `category` (optional), `priority` (optional), `completed` (optional)
- **Response (200 OK)**:
  ```json
  [
    {
      "id": 1,
      "title": "Study Calculus",
      "description": "Chapter 4 limits and derivatives",
      "category": "Study",
      "priority": "High",
      "due_date": "2026-12-15T23:59:59Z",
      "completed": false,
      "completed_at": null
    }
  ]
  ```

### Create Task
- **Endpoint**: `POST /api/tasks`
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "title": "Study Calculus",
    "description": "Chapter 4 limits and derivatives",
    "category": "Study",
    "priority": "High",
    "due_date": "2026-12-15T23:59:59Z"
  }
  ```
- **Response (201 Created)**: Task object.

### Update Task
- **Endpoint**: `PUT /api/tasks/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**: Partial task update fields.
- **Response (200 OK)**: Updated task object.

### Delete Task
- **Endpoint**: `DELETE /api/tasks/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Response (204 No Content)**

### Complete Task (Gamified Action)
- **Endpoint**: `POST /api/tasks/:id/complete`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**:
  ```json
  {
    "task": { /* updated task object with completed: true */ },
    "points_awarded": 50,
    "user": {
      "total_points": 150,
      "current_level": 1
    },
    "new_badges": [
      {
        "code": "FIRST_TASK",
        "name": "First Step",
        "description": "Completed your first task!"
      }
    ]
  }
  ```

---

## Gamification & Statistics Endpoints

### Get User Profile & Badges
- **Endpoint**: `GET /api/user/profile`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**:
  ```json
  {
    "id": 1,
    "username": "student_pro",
    "email": "student@example.com",
    "total_points": 150,
    "current_level": 1,
    "badges": [
      {
        "code": "FIRST_TASK",
        "name": "First Step",
        "earned_at": "2026-12-12T10:00:00Z"
      }
    ]
  }
  ```

### Get Progress Statistics
- **Endpoint**: `GET /api/statistics`
- **Headers**: `Authorization: Bearer <token>`
- **Query Parameters**: `period` (`daily` or `weekly`)
- **Response (200 OK)**:
  ```json
  {
    "period": "weekly",
    "date_start": "2026-12-06",
    "date_end": "2026-12-12",
    "total_tasks_completed": 5,
    "total_tasks_pending": 2,
    "points_earned": 250,
    "completion_rate": 71.4
  }
  ```
