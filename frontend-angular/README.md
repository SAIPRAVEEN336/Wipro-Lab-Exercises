# Angular Frontend - Student Management System

This is an Angular (v22) standalone-component frontend that connects to the Spring Boot REST API.

## Prerequisites
- Node.js 18+ and npm
- Angular CLI: `npm install -g @angular/cli`
- Backend: Spring Boot API running on `http://localhost:8080`

## Setup
```bash
cd frontend-angular
npm install
```

## Run
```bash
ng serve
# open http://localhost:4200
```

## Build
```bash
ng build
```

## Structure
- `src/app/models/student.ts` - Student TypeScript interface
- `src/app/services/student.service.ts` - HttpClient service calling Spring Boot APIs
- `src/app/components/header/` - Header component (navigation)
- `src/app/components/footer/` - Footer component
- `src/app/components/student-list/` - Student list component (GET/DELETE)
- `src/app/components/student-form/` - Student registration form (POST/PUT) with reactive validation
- `src/app/app.routes.ts` - Application routing (/students, /register, /register/:id)

## API Endpoints consumed
- GET    /api/students
- GET    /api/students/{id}
- POST   /api/students
- PUT    /api/students/{id}
- DELETE /api/students/{id}
