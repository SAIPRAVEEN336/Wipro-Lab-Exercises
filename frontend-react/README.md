# React Frontend - Student Management System

## Prerequisites
- Node.js 18+ and npm (already installed: node v24, npm v11)

## Setup
```bash
cd frontend-react
npm install
```

## Run (development)
```bash
npm run dev
# open http://localhost:5173
```

## Build (production)
```bash
npm run build   # verified ✓
```

## Features
- Header & Footer components
- StudentList component (props) - displays students in a table with Edit/Delete
- StudentRegistrationForm (useState) - create & edit students
- useState for form state, editing mode, and messages
- Axios API layer connected to Spring Boot `http://localhost:8080/api/students`
- GET, POST, PUT, DELETE all wired up

## API Endpoints (Spring Boot backend)
| Method | Endpoint |
|--------|----------|
| GET | /api/students |
| GET | /api/students/{id} |
| POST | /api/students |
| PUT | /api/students/{id} |
| DELETE | /api/students/{id} |

> Backend must be running on port 8080 for the frontend to work. Start the Spring Boot backend first (requires Java + Maven).
