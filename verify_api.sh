#!/bin/bash

BASE_URL="http://localhost:8000/api"
COOKIE_JAR="cookies.txt"

echo "🔍 Starting API Verification..."

# 1. Login
echo "\n1️⃣ Testing Login..."
LOGIN_RESPONSE=$(curl -s -c $COOKIE_JAR -X POST -H "Content-Type: application/json" -d '{"username":"admin","password":"admin123"}' $BASE_URL/login)
echo "Response: $LOGIN_RESPONSE"
if [[ $LOGIN_RESPONSE == *"token"* ]] || [[ $LOGIN_RESPONSE == *"id"* ]]; then
    echo "✅ Login Successful"
else
    echo "❌ Login Failed"
fi

# 2. Check Auth
echo "\n2️⃣ Testing Auth Check..."
AUTH_RESPONSE=$(curl -s -b $COOKIE_JAR $BASE_URL/auth/check)
echo "Response: $AUTH_RESPONSE"

# 3. List Users
echo "\n3️⃣ Testing List Users..."
USERS_RESPONSE=$(curl -s -b $COOKIE_JAR $BASE_URL/users)
echo "Response: ${USERS_RESPONSE:0:100}..." # Truncate

# 4. List Shifts
echo "\n4️⃣ Testing List Shifts..."
SHIFTS_RESPONSE=$(curl -s -b $COOKIE_JAR "$BASE_URL/shifts?month=$(date +%Y-%m)")
echo "Response: ${SHIFTS_RESPONSE:0:100}..."

# 5. List Notifications
echo "\n5️⃣ Testing List Notifications..."
NOTIF_RESPONSE=$(curl -s -b $COOKIE_JAR $BASE_URL/notifications)
echo "Response: $NOTIF_RESPONSE"

# 6. Get Config
echo "\n6️⃣ Testing System Config..."
CONFIG_RESPONSE=$(curl -s -b $COOKIE_JAR $BASE_URL/config)
echo "Response: $CONFIG_RESPONSE"

# Clean up
rm $COOKIE_JAR
echo "\n✨ Verification Complete"
