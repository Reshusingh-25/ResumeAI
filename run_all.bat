@echo off
title ResumeAI Launcher
echo ===================================================
echo             ResumeAI System Launcher
echo ===================================================
echo This script will start the Frontend, Backend, 
echo and AI services in separate command windows.
echo.

echo [1/3] Spawning React Frontend (port 5173)...
start "ResumeAI - React Frontend" cmd /k "cd frontend && npm run dev"

echo [2/3] Spawning Spring Boot Backend (port 8080)...
start "ResumeAI - Spring Boot Backend" cmd /k "cd backend && mvnw.cmd spring-boot:run"

echo [3/3] Spawning Python AI Service (port 8000)...
start "ResumeAI - Python AI Service" cmd /k "cd AI && venv\Scripts\python.exe -m uvicorn app:app --host 0.0.0.0 --port 8000"

echo.
echo ===================================================
echo All services launched!
echo.
echo - React Frontend:     http://localhost:5173
echo - Spring Boot API:     http://localhost:8080
echo - H2 Database Console: http://localhost:8080/h2-console
echo - Python AI API:       http://localhost:8000
echo ===================================================
echo Keep the service windows open during development.
echo Press any key to exit this launcher menu.
pause > nul
