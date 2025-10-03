#!/bin/bash

# Tourism Platform API Testing Scripts
# Base URL Configuration
BASE_URL="http://localhost:8085/api/v1"

# Color codes for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counters
PASSED=0
FAILED=0

# Function to print test results
print_result() {
  if [ $1 -eq 0 ]; then
    echo -e "${GREEN}✓ PASSED:${NC} $2"
    ((PASSED++))
  else
    echo -e "${RED}✗ FAILED:${NC} $2"
    ((FAILED++))
  fi
}

# Function to make API call
api_call() {
  local method=$1
  local endpoint=$2
  local data=$3
  local token=$4
  
  if [ -z "$token" ]; then
    response=$(curl -s -X $method "$BASE_URL$endpoint" \
      -H "Content-Type: application/json" \
      -d "$data")
  else
    response=$(curl -s -X $method "$BASE_URL$endpoint" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $token" \
      -d "$data")
  fi
  
  echo "$response"
}

echo "======================================"
echo "  Tourism Platform API Testing"
echo "======================================"
echo ""

# ==========================================
# 1. AUTHENTICATION TESTS
# ==========================================
echo -e "${YELLOW}[1] Testing Authentication APIs...${NC}"
echo ""

# 1.1 Register Tourist
echo "1.1 Register Tourist..."
REGISTER_DATA='{
  "name": "Test Tourist",
  "email": "tourist'$(date +%s)'@test.com",
  "password": "Test123!",
  "confirm_password": "Test123!",
  "contact_number": "+1234567890",
  "primary_role": "tourist"
}'
REGISTER_RESPONSE=$(api_call POST "/auth/register" "$REGISTER_DATA")
TOURIST_TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.data.token // empty')
TOURIST_ID=$(echo "$REGISTER_RESPONSE" | jq -r '.data.user.id // .data.user._id // empty')

if [ -n "$TOURIST_TOKEN" ]; then
  print_result 0 "Register Tourist"
else
  print_result 1 "Register Tourist"
fi

# 1.2 Register Tour Guide
echo "1.2 Register Tour Guide..."
GUIDE_DATA='{
  "name": "Test Guide",
  "email": "guide'$(date +%s)'@test.com",
  "password": "Test123!",
  "confirm_password": "Test123!",
  "contact_number": "+1234567891",
  "primary_role": "tour_guide",
  "business_name": "Amazing Tours",
  "years_of_experience": 5
}'
GUIDE_RESPONSE=$(api_call POST "/auth/register" "$GUIDE_DATA")
GUIDE_TOKEN=$(echo "$GUIDE_RESPONSE" | jq -r '.data.token // empty')
GUIDE_ID=$(echo "$GUIDE_RESPONSE" | jq -r '.data.user.id // .data.user._id // empty')

if [ -n "$GUIDE_TOKEN" ]; then
  print_result 0 "Register Tour Guide"
else
  print_result 1 "Register Tour Guide"
fi

# 1.3 Login
echo "1.3 Login Tourist..."
LOGIN_DATA='{
  "email": "'$(echo "$REGISTER_DATA" | jq -r '.email')'",
  "password": "Test123!"
}'
LOGIN_RESPONSE=$(api_call POST "/auth/login" "$LOGIN_DATA")
LOGIN_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token // empty')

if [ -n "$LOGIN_TOKEN" ]; then
  print_result 0 "Login Tourist"
else
  print_result 1 "Login Tourist"
fi

# 1.4 Get Current User
echo "1.4 Get Current User..."
ME_RESPONSE=$(api_call GET "/auth/me" "" "$TOURIST_TOKEN")
USER_NAME=$(echo "$ME_RESPONSE" | jq -r '.data.user.name // empty')

if [ "$USER_NAME" == "Test Tourist" ]; then
  print_result 0 "Get Current User"
else
  print_result 1 "Get Current User"
fi

echo ""

# ==========================================
# 2. TOUR PACKAGE TESTS
# ==========================================
echo -e "${YELLOW}[2] Testing Tour Package APIs...${NC}"
echo ""

# 2.1 Create Trip Package
echo "2.1 Create Trip Package..."
PACKAGE_DATA='{
  "package_name": "Paris Adventure",
  "description": "Amazing tour of Paris",
  "destination": "Paris",
  "tour_type": "cultural",
  "duration": {"days": 5, "nights": 4},
  "price_per_person": 350,
  "min_group_size": 2,
  "max_group_size": 10,
  "difficulty_level": "easy",
  "languages_offered": ["English", "French"],
  "inclusions": ["Hotel", "Meals", "Transport"],
  "exclusions": ["Airfare"],
  "is_active": true
}'
PACKAGE_RESPONSE=$(api_call POST "/trip-packages" "$PACKAGE_DATA" "$GUIDE_TOKEN")
PACKAGE_ID=$(echo "$PACKAGE_RESPONSE" | jq -r '.data._id // empty')

if [ -n "$PACKAGE_ID" ]; then
  print_result 0 "Create Trip Package"
else
  print_result 1 "Create Trip Package"
fi

# 2.2 Get Public Packages
echo "2.2 Get Public Packages..."
PUBLIC_PACKAGES=$(api_call GET "/trip-packages/public?page=1&limit=10")
PACKAGE_COUNT=$(echo "$PUBLIC_PACKAGES" | jq -r '.data.packages | length // 0')

if [ $PACKAGE_COUNT -gt 0 ]; then
  print_result 0 "Get Public Packages"
else
  print_result 1 "Get Public Packages"
fi

# 2.3 Get Package by ID
if [ -n "$PACKAGE_ID" ]; then
  echo "2.3 Get Package by ID..."
  PACKAGE_DETAIL=$(api_call GET "/trip-packages/public/$PACKAGE_ID")
  PKG_NAME=$(echo "$PACKAGE_DETAIL" | jq -r '.data.package_name // empty')
  
  if [ "$PKG_NAME" == "Paris Adventure" ]; then
    print_result 0 "Get Package by ID"
  else
    print_result 1 "Get Package by ID"
  fi
fi

# 2.4 Get My Packages (Tour Guide)
echo "2.4 Get My Packages (Tour Guide)..."
MY_PACKAGES=$(api_call GET "/trip-packages/guide/my-packages" "" "$GUIDE_TOKEN")
MY_PKG_COUNT=$(echo "$MY_PACKAGES" | jq -r '.data.packages | length // 0')

if [ $MY_PKG_COUNT -gt 0 ]; then
  print_result 0 "Get My Packages"
else
  print_result 1 "Get My Packages"
fi

echo ""

# ==========================================
# 3. BOOKING TESTS
# ==========================================
echo -e "${YELLOW}[3] Testing Booking APIs...${NC}"
echo ""

# 3.1 Create Tour Booking
if [ -n "$PACKAGE_ID" ] && [ -n "$GUIDE_ID" ]; then
  echo "3.1 Create Tour Booking..."
  BOOKING_DATA='{
    "tour_guide_id": "'$GUIDE_ID'",
    "trip_package_id": "'$PACKAGE_ID'",
    "booking_type": "package",
    "destination": "Paris",
    "start_date": "2024-12-01",
    "end_date": "2024-12-05",
    "number_of_people": 2,
    "travelers": [{"name": "John Doe"}, {"name": "Jane Doe"}],
    "contact_name": "John Doe",
    "contact_email": "john@example.com",
    "contact_phone": "+1234567890",
    "language_preference": "English",
    "special_requests": "Vegetarian meals",
    "total_amount": 700
  }'
  BOOKING_RESPONSE=$(api_call POST "/booking/tour-guide/create" "$BOOKING_DATA" "$TOURIST_TOKEN")
  BOOKING_ID=$(echo "$BOOKING_RESPONSE" | jq -r '.data.booking._id // empty')
  
  if [ -n "$BOOKING_ID" ]; then
    print_result 0 "Create Tour Booking"
  else
    print_result 1 "Create Tour Booking"
    echo "Error: $(echo "$BOOKING_RESPONSE" | jq -r '.message // empty')"
  fi
fi

# 3.2 Get Tourist Bookings
echo "3.2 Get Tourist Bookings..."
TOURIST_BOOKINGS=$(api_call GET "/booking/tour-guide/my-bookings" "" "$TOURIST_TOKEN")
TOURIST_BOOKING_COUNT=$(echo "$TOURIST_BOOKINGS" | jq -r '.data.bookings | length // 0')

if [ $TOURIST_BOOKING_COUNT -gt 0 ]; then
  print_result 0 "Get Tourist Bookings"
else
  print_result 1 "Get Tourist Bookings"
fi

# 3.3 Get Guide Bookings
echo "3.3 Get Guide Bookings..."
GUIDE_BOOKINGS=$(api_call GET "/tour-guide/bookings" "" "$GUIDE_TOKEN")
GUIDE_BOOKING_COUNT=$(echo "$GUIDE_BOOKINGS" | jq -r '.data.bookings | length // 0')

if [ $GUIDE_BOOKING_COUNT -gt 0 ]; then
  print_result 0 "Get Guide Bookings"
else
  print_result 1 "Get Guide Bookings"
fi

# 3.4 Update Booking Status
if [ -n "$BOOKING_ID" ]; then
  echo "3.4 Update Booking Status..."
  UPDATE_DATA='{"status": "confirmed"}'
  UPDATE_RESPONSE=$(api_call PUT "/tour-guide/bookings/$BOOKING_ID/status" "$UPDATE_DATA" "$GUIDE_TOKEN")
  UPDATE_SUCCESS=$(echo "$UPDATE_RESPONSE" | jq -r '.success // false')
  
  if [ "$UPDATE_SUCCESS" == "true" ]; then
    print_result 0 "Update Booking Status"
  else
    print_result 1 "Update Booking Status"
  fi
fi

echo ""

# ==========================================
# 4. SEARCH TESTS
# ==========================================
echo -e "${YELLOW}[4] Testing Search APIs...${NC}"
echo ""

# 4.1 Search Providers
echo "4.1 Search Providers..."
SEARCH_PROVIDERS=$(api_call GET "/search/providers?role=tour_guide&page=1&limit=10")
PROVIDER_COUNT=$(echo "$SEARCH_PROVIDERS" | jq -r '.data.users | length // 0')

if [ $PROVIDER_COUNT -gt 0 ]; then
  print_result 0 "Search Providers"
else
  print_result 1 "Search Providers"
fi

# 4.2 Get Provider Details
if [ -n "$GUIDE_ID" ]; then
  echo "4.2 Get Provider Details..."
  PROVIDER_DETAIL=$(api_call GET "/search/providers/$GUIDE_ID")
  PROVIDER_NAME=$(echo "$PROVIDER_DETAIL" | jq -r '.data.user.name // empty')
  
  if [ "$PROVIDER_NAME" == "Test Guide" ]; then
    print_result 0 "Get Provider Details"
  else
    print_result 1 "Get Provider Details"
  fi
fi

echo ""

# ==========================================
# 5. GALLERY TESTS
# ==========================================
echo -e "${YELLOW}[5] Testing Gallery APIs...${NC}"
echo ""

# 5.1 Get My Gallery
echo "5.1 Get My Gallery..."
MY_GALLERY=$(api_call GET "/provider/gallery" "" "$GUIDE_TOKEN")
GALLERY_SUCCESS=$(echo "$MY_GALLERY" | jq -r '.success // false')

if [ "$GALLERY_SUCCESS" == "true" ]; then
  print_result 0 "Get My Gallery"
else
  print_result 1 "Get My Gallery"
fi

# 5.2 Get Public Gallery
if [ -n "$GUIDE_ID" ]; then
  echo "5.2 Get Public Gallery..."
  PUBLIC_GALLERY=$(api_call GET "/provider/gallery/public/$GUIDE_ID")
  PUBLIC_GALLERY_SUCCESS=$(echo "$PUBLIC_GALLERY" | jq -r '.success // false')
  
  if [ "$PUBLIC_GALLERY_SUCCESS" == "true" ]; then
    print_result 0 "Get Public Gallery"
  else
    print_result 1 "Get Public Gallery"
  fi
fi

echo ""

# ==========================================
# TEST SUMMARY
# ==========================================
echo "======================================"
echo "  Test Summary"
echo "======================================"
echo -e "${GREEN}Passed:${NC} $PASSED"
echo -e "${RED}Failed:${NC} $FAILED"
echo "Total:  $(($PASSED + $FAILED))"
echo ""

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}All tests passed! ✓${NC}"
  exit 0
else
  echo -e "${RED}Some tests failed! ✗${NC}"
  exit 1
fi

# Use one of these valid branch name formats:
# git checkout -b tourguide-dashboard
# or
# git checkout -b tourguide_dashboard
# or
# git checkout -b final-tourguide-dashboard
