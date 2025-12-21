#!/bin/bash

# ReelFlow AI - Stop Script
# Stops all running services cleanly

echo "🛑 Stopping ReelFlow AI services..."

# Kill processes by PID if files exist
if [ -f ".backend.pid" ]; then
    BACKEND_PID=$(cat .backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        echo "🔧 Stopping backend (PID: $BACKEND_PID)..."
        kill $BACKEND_PID
    fi
    rm -f .backend.pid
fi

if [ -f ".frontend.pid" ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        echo "🎨 Stopping frontend (PID: $FRONTEND_PID)..."
        kill $FRONTEND_PID
    fi
    rm -f .frontend.pid
fi

# Fallback: kill by port
echo "🔍 Checking for processes on ports 3000 and 3001..."

# Kill process on port 3001 (backend)
BACKEND_PORT_PID=$(lsof -ti:3001)
if [ ! -z "$BACKEND_PORT_PID" ]; then
    echo "🔧 Killing backend process on port 3001 (PID: $BACKEND_PORT_PID)..."
    kill $BACKEND_PORT_PID
fi

# Kill process on port 3000 (frontend)
FRONTEND_PORT_PID=$(lsof -ti:3000)
if [ ! -z "$FRONTEND_PORT_PID" ]; then
    echo "🎨 Killing frontend process on port 3000 (PID: $FRONTEND_PORT_PID)..."
    kill $FRONTEND_PORT_PID
fi

# Clean up log files
if [ -f "backend.log" ]; then
    rm backend.log
fi

if [ -f "frontend.log" ]; then
    rm frontend.log
fi

echo "✅ All ReelFlow AI services stopped"
echo "🧹 Log files cleaned up"
echo ""
echo "To restart: ./deploy.sh"