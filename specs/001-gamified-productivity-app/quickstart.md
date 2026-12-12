# Quickstart Validation Guide: Gamified Personal Productivity App

**Feature**: Gamified Personal Productivity App (`001-gamified-productivity-app`)

## Prerequisites

- Node.js 20+ installed
- npm package manager

## Setup & Installation

1. Install dependencies for backend and frontend:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Run tests to verify initial environment:
   ```bash
   cd backend && npm test
   cd ../frontend && npm test
   ```

## Running the Application

1. Start the backend API server:
   ```bash
   cd backend
   npm run dev
   ```
2. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

## End-to-End Validation Scenarios

1. **User Registration & Login**:
   - Navigate to registration page, sign up with `student@example.com` / `securePass123`.
   - Verify automatic login and redirection to dashboard showing Level 1, 0 points.
2. **Task Creation & Classification**:
   - Create a task: Title: "Study Calculus", Category: "Study", Priority: "High", Due Date: Tomorrow.
   - Verify task appears correctly in task list.
3. **Gamification & Points Verification**:
   - Mark "Study Calculus" as complete.
   - Verify user points increase by 50 points and level remains 1 or updates if threshold reached.
   - Toggle task completion off and back on; verify points do not duplicate.
4. **Progress Tracking**:
   - Navigate to Statistics page, verify daily/weekly completed task count and points summary reflect accurately.
