@echo off
echo ============================================
echo   Real-time Stock Monitor - Java Edition
echo ============================================
echo.

echo [1/2] Starting Spring Boot backend on port 8080...
start "Stock Monitor Backend" cmd /k "cd backend && mvn spring-boot:run"

timeout /t 8 /nobreak > nul

echo [2/2] Starting React frontend on port 5173...
start "Stock Monitor Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ✓ Backend:  http://localhost:8080
echo ✓ Frontend: http://localhost:5173
echo.
echo Open http://localhost:5173 in your browser.
pause
