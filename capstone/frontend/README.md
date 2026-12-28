# Capstone Frontend (React + JWT)

Quick React starter for the capstone project. Connects to the Spring Boot backend with JWT authentication.

## Setup
```bash
cd capstone/frontend
npm install
npm run dev   # Vite dev server on http://localhost:5173
```

## Features
- Login / Register (JWT auth)
- Student list with JWT-protected CRUD
- Bearer token stored in localStorage and sent on API requests

## Files to create
- `src/api.js` - axios instance with auth interceptor (attach Bearer token)
- `src/components/Login.jsx`, `src/components/Register.jsx`
- `src/components/Header.jsx`, `src/components/Footer.jsx`
- `src/components/StudentList.jsx`
- `src/components/StudentForm.jsx`
- `src/App.jsx` - routes: /login, /register, /students

See `backend/README.md` (earlier module) for Postman API testing details.
