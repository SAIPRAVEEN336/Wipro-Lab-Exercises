# Capstone Architecture - Student Management System

## Overview
Full-stack Student Management System combining Spring Boot backend, React/Angular frontend, MySQL database, JWT authentication, microservices design, and Kafka event streaming.

## Layers
1. **Client Layer** - React (Vite) or Angular (v22) frontend consuming REST APIs.
2. **API Gateway / Backend** - Spring Boot (capstone-backend) exposing REST endpoints on port 8080.
3. **Data Layer** - MySQL 8.0 database (`capstone_db`).
4. **Event Layer** - Apache Kafka (`student-events` topic) for student CRUD events.

## Microservices Design (logical separation)
- **auth-service** (`/api/auth`) - user registration & login, JWT issuance.
- **student-service** (`/api/students`) - CRUD operations on students; publishes events to Kafka.
- **event-consumer** (optional separate service) - consumes Kafka `student-events` for analytics/audit/logging.

Communication between services is synchronous via REST (frontend -> backend) and asynchronous via Kafka (backend -> consumers).

## JWT Authentication Flow
1. Client sends `POST /api/auth/login` with username/password.
2. Backend validates credentials, generates signed JWT (HS256) with expiry.
3. Client stores JWT (localStorage) and sends `Authorization: Bearer <token>` on protected requests.
4. `JwtAuthFilter` validates the token on each request and sets the Spring Security context.
5. Endpoint authorization: `ADMIN` can delete; `USER`/`ADMIN` can read/create/update.

## Kafka Integration
- Topic: `student-events`
- Events published on CREATE/UPDATE/DELETE: `{ action, timestamp, payload }`
- Enables decoupled auditing, notifications, or analytics consumers.

## Technology Stack
- Java 17, Spring Boot 3.2.5, Spring Security, Spring Data JPA, Spring Kafka
- MySQL 8.0, JJWT 0.12.3, BCrypt
- React (Vite) / Angular 22 (TypeScript)
- Docker & Docker Compose

## Running
```bash
cd capstone
docker-compose up --build
# Backend: http://localhost:8080
# Frontend: http://localhost:5173
```

## GitHub Upload
See `GITHUB_SETUP.md` for instructions to push this project to GitHub.
