#!/usr/bin/env bash
set -e

echo "============================================"
echo "  Real-time Stock Monitor - Java Edition"
echo "============================================"
echo ""

# Start backend
echo "[1/2] Starting Spring Boot backend on port 8080..."
cd backend
mvn spring-boot:run &
BACKEND_PID=$!
cd ..

echo "Waiting for backend to initialize..."
sleep 8

# Start frontend
echo "[2/2] Starting React frontend on port 5173..."
cd frontend
npm install --silent
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✓ Backend:  http://localhost:8080"
echo "✓ Frontend: http://localhost:5173"
echo ""
echo "Open http://localhost:5173 in your browser."
echo "Press Ctrl+C to stop both servers."

# Wait and clean up on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" EXIT
wait
