#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting Tourvana Development Environment${NC}"
echo ""

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo -e "${YELLOW}⚠️  MongoDB not detected. Please start MongoDB first:${NC}"
    echo -e "${YELLOW}   sudo systemctl start mongod${NC}"
    echo -e "${YELLOW}   OR${NC}"
    echo -e "${YELLOW}   docker run -d -p 27017:27017 --name mongodb mongo:latest${NC}"
    echo ""
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js first.${NC}"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed. Please install npm first.${NC}"
    exit 1
fi

# Install backend dependencies if needed
if [ ! -d "backend/node_modules" ]; then
    echo -e "${YELLOW}📦 Installing backend dependencies...${NC}"
    cd backend && npm install && cd ..
fi

# Install frontend dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing frontend dependencies...${NC}"
    npm install
fi

# Create .env files if they don't exist
if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}📝 Creating backend .env file...${NC}"
    cp backend/.env.example backend/.env
fi

if [ ! -f ".env" ]; then
    echo -e "${YELLOW}📝 Creating frontend .env file...${NC}"
    cp .env.example .env
fi

# Function to cleanup background processes
cleanup() {
    echo -e "\n${YELLOW}🛑 Shutting down servers...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Set up trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

echo -e "${GREEN}🔧 Starting Backend Server...${NC}"
cd backend && npm run dev &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

echo -e "${GREEN}🎨 Starting Frontend Server...${NC}"
npm run dev &
FRONTEND_PID=$!

# Wait a moment for frontend to start
sleep 3

echo ""
echo -e "${GREEN}✅ Tourvana Development Environment Started!${NC}"
echo ""
echo -e "${BLUE}📱 Frontend: http://localhost:5173${NC}"
echo -e "${BLUE}🔧 Backend:  http://localhost:8085${NC}"
echo -e "${BLUE}📊 Health:   http://localhost:8085/health${NC}"
echo ""
echo -e "${YELLOW}Sample Login Credentials:${NC}"
echo -e "${YELLOW}Admin:          admin@tourvana.com / Admin@123${NC}"
echo -e "${YELLOW}Customer:       customer@example.com / password123${NC}"
echo -e "${YELLOW}Event Manager:  events@example.com / password123${NC}"
echo -e "${YELLOW}Hotel Manager:  hotel@example.com / password123${NC}"
echo ""
echo -e "${GREEN}Press Ctrl+C to stop both servers${NC}"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID