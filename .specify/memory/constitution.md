<!--
Sync Impact Report:
- Version change: 1.0.0 -> 2.0.0
- List of modified principles:
  * IV. Transactional Integrity & Auditability (Ledger-First) -> IV. Data Consistency & Reward Verification (Simple & Auditable)
  * III. Modularity & Domain Isolation (Clarified for solo university project scope)
  * V. Simplicity, Predictability & Clean Code (Updated to emphasize lean individual workflow)
- Added sections: None
- Modified sections:
  * Quality Standards & Security Constraints (Removed arbitrary enterprise latency thresholds and heavy concurrency locks; added simple duplicate reward prevention and right-sized architecture)
  * Development Workflow & Quality Gates (Replaced mandatory peer review with structured individual code reviews / self-reviews and automated verification gates)
  * Governance (Adapted amendment procedure for individual developer ownership)
- Removed sections: None
- Follow-up TODOs: None
-->

# Proyecto Recompensa Constitution

## Core Principles

### I. Specification-First & Traceability (NON-NEGOTIABLE)
Every capability, user journey, and domain feature MUST originate from an approved specification artifact (`.specify/`) defining user stories, acceptance criteria, and boundary conditions before implementation begins. Direct code additions without a corresponding specification are forbidden. All implementations, tests, and documentation MUST remain bi-directionally traceable to their governing specification.
*Rationale*: Guarantees requirement clarity, avoids scope creep, and ensures that software quality objectives remain measurable and verifiable throughout the software lifecycle.

### II. Test-First Quality & High Coverage (NON-NEGOTIABLE)
Automated testing is non-negotiable and MUST follow a Test-Driven Development (TDD) or test-first approach. Unit and integration tests MUST be created alongside or prior to business logic implementation. All critical business operations (point accumulation, balance checks, reward validation, redemptions, and expiration rules) MUST achieve comprehensive test coverage (minimum 80% coverage on core domain logic) with regression test suites.
*Rationale*: In reward and loyalty systems, errors in points calculation or balance mutations lead directly to incorrect rewards, balance discrepancies, and project quality failures.

### III. Modularity & Domain Isolation
The system architecture MUST enforce modularity and clear separation of concerns (e.g., Users/Accounts, Rules/Points Engine, Rewards Catalog/Redemption). Core domain logic and business rules MUST remain decoupled from infrastructure concerns, delivery mechanisms (CLI, REST, Web), and data storage details.
*Rationale*: Enhances system maintainability, supports isolated unit testing of business rules, and facilitates local testing and maintenance by an individual developer.

### IV. Data Consistency & Reward Verification (Simple & Auditable)
The points and rewards system MUST be simple, consistent, and verifiable. State changes affecting reward balances and redemptions MUST be validated to guarantee data consistency. The system MUST strictly prevent duplicate claims and duplicate reward redemptions through deterministic validation rules and unique identifiers, avoiding unnecessary concurrency complexity that exceeds the academic project scope. Every balance modification MUST record timestamp, operation type, and delta amount.
*Rationale*: Ensures data integrity and duplicate prevention without imposing the overhead and operational burden of an enterprise ledger architecture.

### V. Simplicity, Predictability & Clean Code
Adhere strictly to YAGNI (You Aren't Gonna Need It) and KISS (Keep It Simple, Stupid). Public APIs, domain interfaces, and error responses MUST be explicit, deterministic, and self-documenting. Premature optimization, complex design patterns, or unnecessary architectural layers without direct requirement backing are strictly prohibited.
*Rationale*: Simplicity minimizes defect density and cognitive load, enabling efficient, high-quality solo development.

## Quality Standards & Security Constraints

- **Input Validation**: All data crossing system boundaries MUST be rigorously validated against explicit schemas before processing.
- **Duplicate Prevention**: Operations for claiming rewards, redeeming points, or applying reward codes MUST verify uniqueness and prior status to guarantee no reward can be claimed or redeemed more than once.
- **Defensive Error Handling**: Systems MUST fail safely with descriptive domain errors without leaking internal stack traces or exposing sensitive information.
- **Right-Sized Architecture**: Infrastructure, storage, and runtime choices MUST be lightweight and straightforward to run locally for development, demonstration, and evaluation. Arbitrary enterprise performance benchmarks or heavy clustering are explicitly out of scope.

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

**Version**: 2.0.0 | **Ratified**: 2026-12-12 | **Last Amended**: 2026-12-12
