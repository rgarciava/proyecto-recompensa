<!--
Sync Impact Report:
- Version change: 2.0.0 -> 3.0.0
- List of modified principles:
  * III. Modularity & Domain Isolation -> Expanded to explicitly define core domain modules: Users & Authentication, Task Management (CRUD, categories, priorities, due dates), Gamification Engine (points, levels, virtual badges), and Progress Tracking (daily/weekly statistics).
  * IV. Data Consistency & Reward Verification -> Replaced with IV. Gamification Integrity & Deterministic Reward Verification: ensures points, levels, and badges depend on explicit business rules, and strictly prevents duplicate point awards for the same completed task.
- Added sections:
  * Explicit definition of core functional scope (productivity web app for students/individuals) and clear out-of-scope boundaries (native mobile app, external calendar integrations, AI recommendations, social interaction, real-purchase store, ADHD diagnosis/treatment).
  * Explicit quality standards for Usability and Accessibility.
  * Explicit security, authentication, authorization, and data privacy constraints.
- Modified sections:
  * Quality Standards & Security Constraints: Added authentication, authorization, data privacy, input validation, duplicate task completion prevention, usability, accessibility, and right-sized architecture.
  * Development Workflow & Quality Gates: Retained specification-driven development, automated gates, individual code reviews (self-reviews), and regression prevention.
  * Governance: Updated for v3.0.0 individual developer ownership and semester/academic evolution.
- Follow-up TODOs: None
-->

# Proyecto Recompensa Constitution

## Core Principles

### I. Specification-First & Traceability (NON-NEGOTIABLE)
Every capability, user journey, and domain feature MUST originate from an approved specification artifact (`.specify/`) defining user stories, acceptance criteria, and boundary conditions before implementation begins. Direct code additions without a corresponding specification are forbidden. All implementations, tests, and documentation MUST remain bi-directionally traceable to their governing specification.
*Rationale*: Guarantees requirement clarity, avoids scope creep, and ensures that software quality objectives remain measurable and verifiable throughout the software lifecycle.

### II. Test-First Quality & High Coverage (NON-NEGOTIABLE)
Automated testing is non-negotiable and MUST follow a Test-Driven Development (TDD) or test-first approach. Unit and integration tests MUST be created alongside or prior to business logic implementation. All critical business operations (user authentication, task lifecycle, point calculation, level progression, badge unlocking, and statistics aggregation) MUST achieve comprehensive test coverage (minimum 80% coverage on core domain logic) with regression test suites.
*Rationale*: In a gamified productivity application, errors in task status updates, point accumulation, or level thresholds directly undermine user trust and system motivation.

### III. Modularity & Domain Isolation
The system architecture MUST enforce modularity and clear separation of concerns across core domain boundaries:
1. **Users & Authentication**: Account creation, secure login, and session/authorization management.
2. **Task Management**: CRUD operations, category and priority classification, and due date assignment.
3. **Gamification Engine**: Point calculation rules, level progression curves, and virtual badge unlocking conditions.
4. **Progress Tracking**: Aggregation and calculation of daily and weekly productivity statistics.
Core domain logic and business rules MUST remain decoupled from infrastructure concerns, delivery mechanisms (web interface, API), and persistence details.
*Rationale*: Enhances system maintainability, supports isolated unit testing of business rules, and facilitates local testing and maintenance by an individual developer.

### IV. Gamification Integrity & Deterministic Reward Verification
The gamification mechanics (points, levels, and badges) MUST be simple, consistent, and fully deterministic. State changes affecting user progression MUST be validated against explicit business rules:
- **Duplicate Prevention**: A completed task MUST strictly prevent duplicate point awards or reward triggers through unique task completion tracking and idempotent operations.
- **Verifiable Rules**: Level thresholds and badge unlocking criteria MUST rely on explicit, testable formulas without hidden side effects or stochastic anomalies.
Every progression event MUST record timestamp, event type, and delta values for auditability.
*Rationale*: Guarantees fairness, predictability, and integrity in user motivation and progress tracking.

### V. Simplicity, Predictability & Clean Code
Adhere strictly to YAGNI (You Aren't Gonna Need It) and KISS (Keep It Simple, Stupid). Public APIs, domain interfaces, and error responses MUST be explicit, deterministic, and self-documenting. Premature optimization, complex design patterns, or unnecessary architectural layers without direct requirement backing are strictly prohibited. The architecture MUST remain simple and proportional to an individually developed university project.
*Rationale*: Simplicity minimizes defect density and cognitive load, enabling efficient, high-quality solo development.

## Scope Boundaries

### In-Scope Functional Capabilities
- User registration and secure login.
- Task CRUD (creation, editing, deletion, querying).
- Activity classification by category and priority.
- Due date assignment and management.
- Points system for completed tasks.
- Level progression system based on accumulated points.
- Virtual badge unlocking upon reaching defined objectives.
- Daily and weekly progress statistics.

### Explicitly Out-of-Scope
- Native mobile application.
- External calendar integrations.
- Artificial intelligence for activity recommendations.
- Social interaction features (sharing, leaderboards, peer networking).
- Reward store with real-world purchases or transactions.
- Clinical diagnosis or treatment of attention disorders.

## Quality Standards & Security Constraints

- **Security, Authentication & Authorization**: All endpoints and data access mechanisms MUST authenticate users and enforce strict authorization boundaries ensuring users can only access and modify their own tasks and profile data. Passwords and sensitive data MUST be handled securely using industry-standard hashing and encryption practices.
- **Data Privacy**: User personal data and productivity records MUST be kept private and handled in compliance with baseline data protection expectations.
- **Input Validation**: All data crossing system boundaries MUST be rigorously validated against explicit schemas before processing.
- **Duplicate Prevention**: Operations for completing tasks or claiming progression points MUST verify task state to guarantee no task can award points more than once.
- **Usability & Accessibility**: The user interface MUST provide clear feedback, intuitive navigation, readable typography, and accessible design patterns to support students and individuals effectively.
- **Defensive Error Handling**: Systems MUST fail safely with descriptive domain errors without leaking internal stack traces or exposing sensitive information.
- **Right-Sized Architecture**: Infrastructure, storage, and runtime choices MUST be lightweight and straightforward to run locally for development, demonstration, and evaluation. Arbitrary enterprise performance benchmarks or heavy clustering are explicitly out of scope, and no unselected frameworks or technologies are artificially imposed.

## Development Workflow & Quality Gates

- **Specification-Driven Development**: No feature branch or module implementation may begin without an approved specification and implementation plan.
- **Automated Verification Gates**: All automated test suites, linting, and type checking MUST pass prior to integrating changes.
- **Individual Code Reviews (Self-Reviews)**: Mandatory peer reviews are not required. Instead, the developer MUST perform structured individual code reviews (self-reviews) against a defined quality checklist prior to finalizing any feature or merging changes into the main branch. The self-review MUST verify adherence to this Constitution, requirement traceability, and the 80% test coverage minimum on domain logic.
- **Regression Prevention**: Any bug fix MUST be accompanied by an automated regression test verifying that the issue is resolved before closing the task.

## Governance

This Constitution acts as the supreme technical and architectural authority for Proyecto Recompensa.
- **Amendment Procedure**: As an individually developed project, amendments to `.specify/memory/constitution.md` may be made by the project author whenever project requirements or academic constraints evolve. All amendments MUST be documented with a clear justification, semantic version bump, and an update to the Sync Impact Report.
- **Versioning Policy**: Semantic versioning (MAJOR for breaking governance/principle removals or redefinitions; MINOR for additions of new principles or sections; PATCH for wording clarifications and refinements).
- **Compliance Review**: All design artifacts (`/speckit.plan`), task breakdowns (`/speckit.tasks`), and individual code reviews (self-reviews) MUST actively confirm adherence to these principles.

**Version**: 3.0.0 | **Ratified**: 2026-12-12 | **Last Amended**: 2026-12-12
