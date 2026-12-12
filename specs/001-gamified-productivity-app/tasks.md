---
description: "Task list for Gamified Personal Productivity App implementation"
---

# Tasks: Gamified Personal Productivity App

**Input**: Design documents from `specs/001-gamified-productivity-app/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description with file path`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., [US1], [US2], [US3], [US4])
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for decoupled backend and frontend packages

- [ ] T001 Create project root structure with backend/ and frontend/ directories per implementation plan
- [ ] T002 Initialize backend Node.js TypeScript project with Express and better-sqlite3 in backend/package.json
- [ ] T003 [P] Initialize frontend React TypeScript Vite project in frontend/package.json
- [ ] T004 [P] Configure TypeScript compilation settings in backend/tsconfig.json and frontend/tsconfig.json
- [ ] T005 [P] Configure Vitest testing framework for backend in backend/vitest.config.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T006 Setup SQLite database connection and initialization script in backend/src/database/db.ts
- [ ] T007 [P] Implement secure password hashing and JWT token utility helpers in backend/src/services/auth_utils.ts
- [ ] T008 [P] Implement authentication middleware for verifying JWT tokens in backend/src/middleware/auth.ts
- [ ] T009 Implement base Express server entry point and error handling middleware in backend/src/index.ts
- [ ] T010 Setup environment configuration management in backend/.env.example

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - User Account & Authentication (Priority: P1) 🎯 MVP

**Goal**: Users can register a new account, securely log in, and access their personal profile and data.

**Independent Test**: Can be fully tested by registering a new user, logging out, logging back in, and verifying profile access via API and frontend.

### Implementation for User Story 1

- [ ] T011 [P] [US1] Create User model and database table schema in backend/src/models/user.ts citing `data-model.md` fields (`User.id`, `User.username`, `User.email`, `User.password_hash`, `User.total_points`, `User.current_level`, `User.created_at`)
- [ ] T012 [US1] Implement user registration and login service logic in backend/src/services/user_service.py (or userService.ts) in backend/src/services/user_service.ts
- [ ] T013 [US1] Implement authentication API endpoints (`POST /api/auth/register`, `POST /api/auth/login`) per `contracts/api.md` in backend/src/api/auth.ts
- [ ] T014 [P] [US1] Create frontend API client and authentication context in frontend/src/services/auth.ts and frontend/src/context/AuthContext.tsx
- [ ] T015 [US1] Create frontend registration and login pages in frontend/src/pages/RegisterPage.tsx and frontend/src/pages/LoginPage.tsx

**Checkpoint**: User Story 1 is fully functional and testable independently

---

## Phase 4: User Story 2 - Task Management & Classification (Priority: P2)

**Goal**: Users can create, view, edit, delete, and organize personal tasks by category, priority, and due date.

**Independent Test**: Can be fully tested by creating tasks with categories, priorities, and due dates, filtering them, editing them, and deleting them.

### Implementation for User Story 2

- [ ] T016 [P] [US2] Create Task model and database table schema in backend/src/models/task.ts citing `data-model.md` fields (`Task.id`, `Task.user_id`, `Task.title`, `Task.description`, `Task.category`, `Task.priority`, `Task.due_date`, `Task.completed`, `Task.completed_at`, `Task.created_at`)
- [ ] T017 [US2] Implement task CRUD and filtering service logic in backend/src/services/task_service.ts
- [ ] T018 [US2] Implement task API endpoints (`GET /api/tasks`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`) per `contracts/api.md` in backend/src/api/tasks.ts
- [ ] T019 [P] [US2] Create frontend task management service in frontend/src/services/task.ts
- [ ] T020 [US2] Create frontend task dashboard, task creation form, and filtering components in frontend/src/pages/TaskDashboard.tsx and frontend/src/components/TaskList.tsx

**Checkpoint**: User Stories 1 AND 2 work independently

---

## Phase 5: User Story 3 - Points, Levels, and Badges Gamification (Priority: P3)

**Goal**: Users earn points upon completing tasks, advance through levels based on total points, and unlock virtual badges upon reaching milestones.

**Independent Test**: Can be fully tested by completing tasks, verifying idempotent points accumulation, level progression rules, and virtual badge unlocks.

### Implementation for User Story 3

- [ ] T021 [P] [US3] Create Badge and UserBadge models and table schemas in backend/src/models/badge.ts citing `data-model.md` fields (`Badge.id`, `Badge.code`, `Badge.name`, `Badge.description`, `Badge.icon_url`, `UserBadge.id`, `UserBadge.user_id`, `UserBadge.badge_id`, `UserBadge.earned_at`)
- [ ] T022 [US3] Implement gamification service with idempotent task completion verification, point accrual, level calculation formula (`floor(total_points / 500) + 1`), and badge milestone evaluation in backend/src/services/gamification_service.ts citing `data-model.md` fields (`User.total_points`, `User.current_level`, `Task.completed`, `Task.completed_at`)
- [ ] T023 [US3] Implement Complete Task endpoint (`POST /api/tasks/:id/complete`) and User Profile endpoint (`GET /api/user/profile`) per `contracts/api.md` in backend/src/api/gamification.ts
- [ ] T024 [P] [US3] Create frontend gamification service and components for displaying points, level progress bar, and badges in frontend/src/components/GamificationWidget.tsx and frontend/src/components/BadgeList.tsx
- [ ] T025 [US3] Integrate task completion action with gamification rewards in frontend/src/pages/TaskDashboard.tsx

**Checkpoint**: User Stories 1, 2, and 3 work independently

---

## Phase 6: User Story 4 - Progress Tracking & Statistics (Priority: P4)

**Goal**: Users view daily and weekly statistics showing pending and completed tasks, point gains, and overall productivity progress.

**Independent Test**: Can be fully tested by completing tasks over daily/weekly cycles and verifying statistical summaries and charts.

### Implementation for User Story 4

- [ ] T026 [US4] Implement statistics aggregation service querying task completion timestamps per `data-model.md` StatisticSummary DTO fields (`StatisticSummary.period`, `StatisticSummary.date_start`, `StatisticSummary.date_end`, `StatisticSummary.total_tasks_completed`, `StatisticSummary.total_tasks_pending`, `StatisticSummary.points_earned`, `StatisticSummary.completion_rate`) in backend/src/services/statistics_service.ts
- [ ] T027 [US4] Implement Get Progress Statistics endpoint (`GET /api/statistics`) per `contracts/api.md` in backend/src/api/statistics.ts
- [ ] T028 [P] [US4] Create frontend statistics service in frontend/src/services/statistics.ts
- [ ] T029 [US4] Create frontend progress statistics dashboard and charts in frontend/src/pages/StatisticsPage.tsx

**Checkpoint**: All user stories independently functional

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T030 [P] Add comprehensive input validation schemas using Zod or express-validator across all backend endpoints in backend/src/middleware/validation.ts
- [ ] T031 [P] Update documentation and developer README in backend/README.md and frontend/README.md referencing `quickstart.md`
- [ ] T032 Code cleanup, refactoring, and security header hardening across backend/src/index.ts
- [ ] T033 [P] Add unit and integration test suite using Vitest in backend/tests/unit/ and backend/tests/integration/ covering core domain logic
- [ ] T034 Execute end-to-end validation scenarios per `specs/001-gamified-productivity-app/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion (P1 → P2 → P3 → P4)
- **Polish (Final Phase)**: Depends on all user stories being complete

### Parallel Opportunities

- T003, T004, T005 in Setup can run in parallel.
- T007, T008 in Foundational can run in parallel.
- Within each user story phase, model creation tasks marked `[P]` can run in parallel with API/frontend setup where independent.
