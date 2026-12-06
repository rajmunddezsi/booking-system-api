<h1>Booking System API Roadmap</h1>

> A hands-on backend engineering project built with **Node.js, Express, and TypeScript**, focused on evolving into a production-ready booking management system through maintainable architecture, practical design patterns, and automated testing.

<sub>This project is actively developed, with each milestone introducing
new functionality and backend engineering concepts through practical
implementation.</sub>

### 01 — Express & Room Management
![Completed](https://img.shields.io/badge/COMPLETED-238636?style=flat-square)

Project setup, TypeScript configuration, REST API fundamentals, CRUD operations,
routing, middleware, and runtime validation with Zod.

### 02 — Booking Management & Architecture
![In Progress](https://img.shields.io/badge/IN_PROGRESS-1F6FEB?style=flat-square)

Booking lifecycle, business logic, centralized error handling, layered architecture,
Repository Pattern, Dependency Injection, automated testing, and SOLID principles.

### 03 — Booking Conflicts & Availability
![Planned](https://img.shields.io/badge/PLANNED-6E7681?style=flat-square)

Time interval validation, overlapping booking detection, room availability,
date handling, race conditions, and idempotency.

### 04 — Database & Persistence
![Planned](https://img.shields.io/badge/PLANNED-6E7681?style=flat-square)

PostgreSQL, SQL, Prisma ORM, relational data modeling, migrations, indexes,
transactions, asynchronous operations, concurrency, and database error handling.

### 05 — Authentication & User Management
![Planned](https://img.shields.io/badge/PLANNED-6E7681?style=flat-square)

User registration, login, password hashing, access and refresh tokens,
HTTP-only cookies, and session management.

### 06 — Authorization & Security
![Planned](https://img.shields.io/badge/PLANNED-6E7681?style=flat-square)

Role-Based Access Control (RBAC), resource ownership, permission management,
CORS, CSRF protection, security headers, and rate limiting.

### 07 — Advanced Testing
![Planned](https://img.shields.io/badge/PLANNED-6E7681?style=flat-square)

Database integration testing, isolated test databases, test coverage,
end-to-end testing, concurrency testing, and failure scenarios.

### 08 — Advanced Backend Engineering
![Planned](https://img.shields.io/badge/PLANNED-6E7681?style=flat-square)

Pagination, filtering, sorting, structured logging, Redis, caching,
event-driven architecture, and practical design patterns.

### 09 — Production & Deployment
![Planned](https://img.shields.io/badge/PLANNED-6E7681?style=flat-square)

Docker, Docker Compose, environment configuration, OpenAPI documentation,
CI/CD pipelines, monitoring, graceful shutdown, and deployment.

### 10 — NestJS Migration
![Optional](https://img.shields.io/badge/OPTIONAL-8957E5?style=flat-square)

Modules, providers, decorators, guards, pipes, interceptors,
and the built-in dependency injection system.


## Current Progress

### Architecture & Software Design

- Layered Architecture
- Separation of Concerns
- Repository Pattern
- Service Layer Pattern
- Constructor-based Dependency Injection
- Interface-based abstractions
- Class-based services and repositories
- Feature-based project structure
- Centralized error handling with custom error classes

### Implemented Features

- Room management with full CRUD operations
- Booking creation and retrieval
- Booking cancellation and state management
- Room existence and booking interval validation
- Runtime request validation with Zod
- Consistent API responses and HTTP status codes
- In-memory data storage through repository abstractions
- Health check endpoint

### Automated Testing

- Unit testing with Vitest
- API integration testing with Supertest
- Isolated repository and service instances
- Test doubles: fakes, stubs, mocks, and spies
- Business logic and repository state verification
- Dependency interaction testing
- Error propagation and failure scenario testing
