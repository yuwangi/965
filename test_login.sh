#!/bin/bash
BASE_URL="http://localhost:8000/api"
COOKIE_JAR="cookies_test.txt"

echo "🕵️‍♀️ Testing Login Security..."

# 1. Correct Password
echo "\n1️⃣ Testing Correct Password (admin / admin123)..."
RESP=$(curl -s -c $COOKIE_JAR -X POST -H "Content-Type: application/json" -d '{"username":"admin","password":"admin123"}' -w "%{http_code}" $BASE_URL/login)
BODY=${RESP::-3}
CODE=${RESP: -3}
echo "Code: $CODE"
echo "Body: $BODY"

# 2. Wrong Password
echo "\n2️⃣ Testing WRONG Password (admin / wrongpass)..."
RESP=$(curl -s -c $COOKIE_JAR -X POST -H "Content-Type: application/json" -d '{"username":"admin","password":"wrongpass"}' -w "%{http_code}" $BASE_URL/login)
BODY=${RESP::-3}
CODE=${RESP: -3}
echo "Code: $CODE"
echo "Body: $BODY"

# 3. Non-existent User
echo "\n3️⃣ Testing Non-existent User (nobody / password)..."
RESP=$(curl -s -c $COOKIE_JAR -X POST -H "Content-Type: application/json" -d '{"username":"nobody","password":"password"}' -w "%{http_code}" $BASE_URL/login)
BODY=${RESP::-3}
CODE=${RESP: -3}
echo "Code: $CODE"
echo "Body: $BODY"

rm $COOKIE_JAR
