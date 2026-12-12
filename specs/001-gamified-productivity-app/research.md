# Research & Technical Decisions: Gamified Personal Productivity App

**Feature**: Gamified Personal Productivity App (`001-gamified-productivity-app`)

## 1. Idempotent Task Completion & Duplicate Point Prevention

- **Decision**: Store a boolean `completed` flag and a `completed_at` timestamp on each task. When a task completion request is received:
  1. Check current task state. If already completed, return success without awarding points again.
  2. If previously incomplete, update status to completed, record `completed_at`, calculate point delta (e.g., 50 points per task), increment user total points atomically, and evaluate level/badge triggers.
- **Rationale**: Completely prevents race conditions or duplicate point awards from repeated completion toggles or rapid client requests.
- **Alternatives Considered**: Event sourcing log (too complex for a right-sized student productivity app); simple boolean toggle without timestamp (vulnerable to duplicate calls).

## 2. Level Progression Formula

- **Decision**: Use a deterministic linear/step formula: `Level = Math.floor(totalPoints / 500) + 1`. Each level requires exactly 500 accumulated points.
- **Rationale**: Easy for users to understand, highly predictable, and simple to compute on every point accrual event.
- **Alternatives Considered**: Exponential progression curves (e.g., $100 \times 1.5^L$) — rejected for v1 in favor of simplicity and predictability.

## 3. Virtual Badge Milestone Evaluation

- **Decision**: Define static badge rules evaluated upon task completion or user profile updates:
  - "First Step": Complete 1 task.
  - "Productive Day": Complete 5 tasks in a single calendar day.
  - "High Achiever": Reach Level 5 (2,500 points).
- **Rationale**: Directly covers core user stories while keeping rule evaluation lightweight and deterministic.
- **Alternatives Considered**: Complex achievement rules engine (over-engineering for v1 scope).

## 4. Statistics Aggregation

- **Decision**: Compute daily and weekly productivity summaries on demand or via lightweight SQL aggregation queries against tasks and completion timestamps.
- **Rationale**: SQLite handles fast date/time filtering and grouping (`GROUP BY date(completed_at)`) efficiently without maintaining heavy materialized state tables.
- **Alternatives Considered**: Pre-aggregated metrics tables — unnecessary given expected single-user data volumes.
