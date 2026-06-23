# Root Level Instructions for GitHub

To make this repository easy to clone and run for ANYONE, please follow these steps to structure your root folder (`project-disaster`).

## 1. Move Files to Root (Optional but Recommended)
Move the `README.md` I created from `disaster-alert-system/README.md` to the main folder `project-disaster/README.md`.

## 2. Create a Root "Run All" Script
Create a new file named `run_project.bat` in the `project-disaster` folder with the following content:

```batch
@echo off
echo Starting Disaster Alert System...

:: Start Backend
start "Backend API" cmd /k "cd disaster-alert-system & run.bat"

:: Start Frontend
start "Frontend App" cmd /k "cd disaster-alert-next & npm install & npm run dev -- -p 3005"

echo Application launching...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3005
```

## 3. Deployment Checklist
- [ ] Ensure `.gitignore` is in BOTH `disaster-alert-system` and `disaster-alert-next` (I created one for the backend).
- [ ] Do NOT upload `node_modules` (ensure it's in frontend .gitignore).
- [ ] Do NOT upload `venv` (I handled this in backend .gitignore).
- [ ] Do NOT upload `.env` (I handled this).
