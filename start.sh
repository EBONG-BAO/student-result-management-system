#!/bin/bash
echo "Starting Student Resort Management System..."

# Kill any existing instances on these ports
echo "Clearing ports 3000 and 8080..."
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:8080 | xargs kill -9 2>/dev/null
sleep 1

# Start API backend
cd /Users/apple/Demo_claude/backend && node server.js &
BACKEND_PID=$!
echo "Backend API started (PID: $BACKEND_PID) on http://localhost:3000"

# Wait for backend to be ready
sleep 2

# Start frontend server
cd /Users/apple/Demo_claude && node server.js &
FRONTEND_PID=$!
echo "Frontend Server started (PID: $FRONTEND_PID) on http://localhost:8080"

echo ""
echo "================================================"
echo "  Student Resort Management System is LIVE"
echo "================================================"
echo "  App:       http://localhost:8080"
echo "  API:       http://localhost:3000/api"
echo "  Downloads: http://localhost:8080/downloads"
echo ""
echo "  Login credentials:"
echo "    Admin:   admin / admin123"
echo "    Teacher: teacher1 / teacher123"
echo "    Staff:   staff1 / staff123"
echo "================================================"
echo ""
echo "Press Ctrl+C to stop both servers"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Servers stopped.'; exit 0" SIGINT SIGTERM
wait
