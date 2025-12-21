#!/bin/bash

# ReelFlow AI - Quick Deployment Script for Motia Hack 2025
# This script sets up the complete ReelFlow AI system

echo "🚀 ReelFlow AI - Motia Hack 2025 Deployment"
echo "============================================="

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version is $NODE_VERSION. Please upgrade to Node.js 18+."
    exit 1
fi

echo "✅ Node.js $(node -v) found"

# Check Redis
if ! command -v redis-server &> /dev/null; then
    echo "❌ Redis is not installed. Please install Redis first."
    echo "   macOS: brew install redis"
    echo "   Ubuntu: sudo apt install redis-server"
    exit 1
fi

echo "✅ Redis found"

# Check if Redis is running
if ! redis-cli ping &> /dev/null; then
    echo "🔄 Starting Redis server..."
    redis-server --daemonize yes
    sleep 2
    
    if ! redis-cli ping &> /dev/null; then
        echo "❌ Failed to start Redis. Please start it manually: redis-server"
        exit 1
    fi
fi

echo "✅ Redis is running"

# Check Python and yt-dlp
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+."
    exit 1
fi

if ! python3 -c "import yt_dlp" &> /dev/null; then
    echo "🔄 Installing yt-dlp..."
    pip3 install yt-dlp
fi

echo "✅ Python and yt-dlp ready"

# Check environment file
if [ ! -f ".env.local" ]; then
    echo "⚠️  .env.local not found. Creating from template..."
    cp .env.example .env.local
    echo ""
    echo "🔑 IMPORTANT: Please edit .env.local and add your API keys:"
    echo "   - PERPLEXITY_API_KEY (required)"
    echo "   - OPENAI_API_KEY (optional, for Whisper)"
    echo "   - DEEPGRAM_API_KEY (optional, for transcription)"
    echo ""
    echo "Press Enter when you've added your API keys..."
    read -r
fi

echo "✅ Environment configuration ready"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd reelflow-ui
npm install
cd ..

echo "✅ All dependencies installed"

# Start the application
echo ""
echo "🚀 Starting ReelFlow AI..."
echo ""

# Start backend in background
echo "🔧 Starting Motia backend on http://localhost:3001..."
npm run dev > backend.log 2>&1 &
BACKEND_PID=$!

# Wait for backend to start
sleep 5

# Check if backend is running
if ! curl -s http://localhost:3001 > /dev/null; then
    echo "❌ Backend failed to start. Check backend.log for errors."
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

echo "✅ Backend started successfully"

# Start frontend in background
echo "🎨 Starting Next.js frontend on http://localhost:3000..."
cd reelflow-ui
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for frontend to start
sleep 10

# Check if frontend is running
if ! curl -s http://localhost:3000 > /dev/null; then
    echo "❌ Frontend failed to start. Check frontend.log for errors."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 1
fi

echo "✅ Frontend started successfully"

# Success message
echo ""
echo "🎉 ReelFlow AI is now running!"
echo "================================"
echo ""
echo "📱 Frontend UI:      http://localhost:3000"
echo "🔧 Backend API:      http://localhost:3001"
echo "📊 Motia Workbench:  http://localhost:3001"
echo ""
echo "🎬 Try it now:"
echo "1. Open http://localhost:3000"
echo "2. Paste a YouTube URL (e.g., https://youtu.be/wWIJNCU8OOs)"
echo "3. Get 5 viral Instagram captions in 30-60 seconds!"
echo ""
echo "📋 Process IDs:"
echo "   Backend PID: $BACKEND_PID"
echo "   Frontend PID: $FRONTEND_PID"
echo ""
echo "🛑 To stop the application:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "📝 Logs:"
echo "   Backend: tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "🏆 Ready for Motia Hack 2025 demo!"

# Save PIDs for easy cleanup
echo "$BACKEND_PID" > .backend.pid
echo "$FRONTEND_PID" > .frontend.pid

# Keep script running
echo ""
echo "Press Ctrl+C to stop all services..."
trap 'echo ""; echo "🛑 Stopping services..."; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; rm -f .backend.pid .frontend.pid; echo "✅ All services stopped"; exit 0' INT

# Wait for user interrupt
while true; do
    sleep 1
done