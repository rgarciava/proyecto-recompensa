# Data Model: Gamified Personal Productivity App

**Feature**: Gamified Personal Productivity App (`001-gamified-productivity-app`)

## Entities

### 1. User
Represents a registered user profile and account state.
- **Fields**:
  - `id`: UUID / Integer (Primary Key)
  - `username`: String (Unique, 3-50 chars)
  - `email`: String (Unique, valid email format)
  - `password_hash`: String (Securely hashed password)
  - `total_points`: Integer (Default: 0, non-negative)
  - `current_level`: Integer (Default: 1, calculated as `floor(total_points / 500) + 1`)
  - `created_at`: Timestamp
- **Relationships**: Has many `Task`, has many `UserBadge`.

### 2. Task
Represents an individual productivity task.
- **Fields**:
  - `id`: UUID / Integer (Primary Key)
  - `user_id`: Integer (Foreign Key to User)
  - `title`: String (1-100 chars, required)
  - `description`: Text (Optional)
  - `category`: String (e.g., "Study", "Work", "Personal", required)
  - `priority`: Enum / String (`Low`, `Medium`, `High`, required)
  - `due_date`: Date / Timestamp (Optional)
  - `completed`: Boolean (Default: false)
  - `completed_at`: Timestamp (Null when incomplete)
  - `created_at`: Timestamp
- **Validation Rules**: `title` cannot be empty; `priority` must be Low, Medium, or High; `user_id` must exist.
- **State Transitions**: `incomplete` (completed: false, completed_at: null) $\rightarrow$ `completed` (completed: true, completed_at: timestamp). Toggling back to incomplete clears `completed_at` but does NOT revoke previously awarded points (ensuring idempotent reward integrity).

### 3. Badge
Defines available virtual achievement badges.
- **Fields**:
  - `id`: UUID / Integer (Primary Key)
  - `code`: String (Unique identifier, e.g., `FIRST_TASK`, `FIVE_TASKS_DAY`, `LEVEL_FIVE`)
  - `name`: String (Display name)
  - `description`: String (Unlock criteria description)
  - `icon_url`: String (Visual asset identifier)

### 4. UserBadge
Represents a badge earned by a user.
- **Fields**:
  - `id`: UUID / Integer (Primary Key)
  - `user_id`: Integer (Foreign Key to User)
  - `badge_id`: Integer (Foreign Key to Badge)
  - `earned_at`: Timestamp
- **Constraints**: Unique combination of `user_id` and `badge_id`.

### 5. StatisticSummary (Computed View / DTO)
Represents aggregated metrics for progress tracking.
- **Fields**:
  - `period`: String (`daily` or `weekly`)
  - `date_start`: Date
  - `date_end`: Date
  - `total_tasks_completed`: Integer
  - `total_tasks_pending`: Integer
  - `points_earned`: Integer
  - `completion_rate`: Float (%)
