# GitHub Upload Instructions

## 1. Create a GitHub repository
- Go to https://github.com and sign in.
- Click **New repository**, name it `student-management-system`.
- Choose Public or Private. Do NOT initialize with README (we already have files).
- Copy the repository URL (HTTPS or SSH).

## 2. Initialize Git locally
Open a terminal in `C:\Users\scc66\OneDrive\Desktop\Wipro-Lab tasks\student-management-system` and run:

```bash
git init
git add .
git commit -m "Initial commit: Student Management System (Spring Boot, React, Angular, Capstone)"
git branch -M main
git remote add origin <YOUR_REPO_URL>
git push -u origin main
```

## 3. Files to exclude (create .gitignore)
Add a `.gitignore` at the project root:

```
node_modules/
dist/
build/
target/
*.iml
.idea/
.vscode/
*.log
.env
.DS_Store
```

> Note: `node_modules`, `dist`, `build`, and `target` are already excluded in each module's `.gitignore` where applicable.

## 4. Sensitive data
Never commit database passwords or JWT secrets. Update `application.yml` / `.env` with your own values before pushing, or use environment variables.

## 5. Verify
- Open your repository on GitHub.
- Confirm `backend/`, `frontend-react/`, `frontend-angular/`, and `capstone/` folders are present.
- Enable GitHub Pages (optional) for frontend demo.
