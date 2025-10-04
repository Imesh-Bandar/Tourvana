#!/bin/bash

# Tourvana Booking System Test Runner
# This script helps you run comprehensive tests for the booking system

echo "🚀 Tourvana Booking System Test Runner"
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${2}${1}${NC}"
}

# Check if servers are running
check_servers() {
    print_status "Checking server status..." $BLUE
    
    # Check backend server
    if curl -s http://localhost:8085/health > /dev/null 2>&1; then
        print_status "✅ Backend server is running (port 8085)" $GREEN
        BACKEND_RUNNING=true
    else
        print_status "❌ Backend server is not running (port 8085)" $RED
        BACKEND_RUNNING=false
    fi
    
    # Check frontend server
    if curl -s http://localhost:5173 > /dev/null 2>&1; then
        print_status "✅ Frontend server is running (port 5173)" $GREEN
        FRONTEND_RUNNING=true
    else
        print_status "❌ Frontend server is not running (port 5173)" $RED
        FRONTEND_RUNNING=false
    fi
}

# Start servers if needed
start_servers() {
    if [ "$BACKEND_RUNNING" = false ]; then
        print_status "Starting backend server..." $YELLOW
        npm run dev > backend.log 2>&1 &
        BACKEND_PID=$!
        sleep 5
        
        if curl -s http://localhost:8085/health > /dev/null 2>&1; then
            print_status "✅ Backend server started successfully" $GREEN
        else
            print_status "❌ Failed to start backend server" $RED
            exit 1
        fi
    fi
    
    if [ "$FRONTEND_RUNNING" = false ]; then
        print_status "Starting frontend server..." $YELLOW
        cd frontend && npm run dev > ../frontend.log 2>&1 &
        FRONTEND_PID=$!
        cd ..
        sleep 5
        
        if curl -s http://localhost:5173 > /dev/null 2>&1; then
            print_status "✅ Frontend server started successfully" $GREEN
        else
            print_status "❌ Failed to start frontend server" $RED
            exit 1
        fi
    fi
}

# Create test users
create_test_users() {
    print_status "Creating test users..." $BLUE
    
    # Test user data
    declare -A users=(
        ["tourist"]='{"name":"Test Tourist","email":"tourist@test.com","password":"password123","role":"tourist"}'
        ["foodprovider"]='{"name":"Test Food Provider","email":"foodprovider@test.com","password":"password123","role":"food_provider","business_name":"Test Restaurant"}'
        ["tourguide"]='{"name":"Test Tour Guide","email":"tourguide@test.com","password":"password123","role":"tour_guide","experience_years":5}'
        ["eventmanager"]='{"name":"Test Event Manager","email":"eventmanager@test.com","password":"password123","role":"event_manager","organization_name":"Test Events"}'
        ["hotelmanager"]='{"name":"Test Hotel Manager","email":"hotelmanager@test.com","password":"password123","role":"hotel_manager","hotel_name":"Test Hotel"}'
    )
    
    for user_type in "${!users[@]}"; do
        response=$(curl -s -X POST http://localhost:8085/api/v1/auth/register \
            -H "Content-Type: application/json" \
            -d "${users[$user_type]}")
        
        if echo "$response" | grep -q '"success":true'; then
            print_status "✅ Created $user_type user" $GREEN
        else
            print_status "ℹ️  $user_type user may already exist" $YELLOW
        fi
    done
}

# Run API tests
run_api_tests() {
    print_status "Running API booking tests..." $BLUE
    
    if [ -f "test-booking-system.js" ]; then
        node test-booking-system.js
    else
        print_status "❌ test-booking-system.js not found" $RED
        exit 1
    fi
}

# Generate frontend test page
generate_frontend_test() {
    print_status "Generating frontend test instructions..." $BLUE
    node test-booking-system.js --frontend-only
    print_status "✅ Frontend test instructions saved to frontend-test-instructions.txt" $GREEN
}

# Cleanup function
cleanup() {
    if [ ! -z "$BACKEND_PID" ]; then
        print_status "Stopping backend server..." $YELLOW
        kill $BACKEND_PID 2>/dev/null
    fi
    
    if [ ! -z "$FRONTEND_PID" ]; then
        print_status "Stopping frontend server..." $YELLOW
        kill $FRONTEND_PID 2>/dev/null
    fi
}

# Main menu
show_menu() {
    echo ""
    print_status "Select test option:" $BLUE
    echo "1. Quick Test (API only)"
    echo "2. Full Test (Start servers + API + Frontend instructions)"
    echo "3. Frontend Test Only (Generate instructions)"
    echo "4. Check Server Status"
    echo "5. Create Test Users Only"
    echo "6. Exit"
    echo ""
    read -p "Enter your choice (1-6): " choice
}

# Handle user choice
handle_choice() {
    case $choice in
        1)
            print_status "Running quick API tests..." $BLUE
            check_servers
            if [ "$BACKEND_RUNNING" = true ]; then
                run_api_tests
            else
                print_status "❌ Backend server must be running for API tests" $RED
                print_status "Please start the backend server first: npm run dev" $YELLOW
            fi
            ;;
        2)
            print_status "Running full test suite..." $BLUE
            check_servers
            start_servers
            create_test_users
            run_api_tests
            generate_frontend_test
            print_status "✅ Full test suite completed!" $GREEN
            print_status "Check the generated files for detailed results" $BLUE
            ;;
        3)
            print_status "Generating frontend test instructions..." $BLUE
            generate_frontend_test
            ;;
        4)
            check_servers
            ;;
        5)
            print_status "Creating test users..." $BLUE
            check_servers
            if [ "$BACKEND_RUNNING" = true ]; then
                create_test_users
            else
                print_status "❌ Backend server must be running to create users" $RED
            fi
            ;;
        6)
            print_status "Exiting..." $BLUE
            cleanup
            exit 0
            ;;
        *)
            print_status "Invalid choice. Please try again." $RED
            ;;
    esac
}

# Trap cleanup on script exit
trap cleanup EXIT

# Main execution
main() {
    # Check if required files exist
    if [ ! -f "package.json" ]; then
        print_status "❌ package.json not found. Please run from project root directory." $RED
        exit 1
    fi
    
    if [ ! -f "test-booking-system.js" ]; then
        print_status "❌ test-booking-system.js not found. Please ensure test files are present." $RED
        exit 1
    fi
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        print_status "Installing dependencies..." $YELLOW
        npm install
    fi
    
    # Show menu and handle choice
    while true; do
        show_menu
        handle_choice
        
        echo ""
        read -p "Press Enter to continue or Ctrl+C to exit..."
    done
}

# Run main function
main