#!/bin/bash

echo "🚀 Testing API Endpoints..."
echo "================================="

# Test Health Check
echo ""
echo "1️⃣ Testing Health Check:"
echo "GET /api/v1/health"
curl -s -X GET http://localhost:3000/api/v1/health -H "Content-Type: application/json" | echo

# Test User Registration
echo ""
echo "2️⃣ Testing User Registration:"
echo "POST /api/v1/auth/register"
curl -s -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "StrongPassword123!",
    "firstName": "Test",
    "lastName": "User"
  }' | echo

# Test User Login
echo ""
echo "3️⃣ Testing User Login:"
echo "POST /api/v1/auth/login"
curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "StrongPassword123!"
  }' | echo

# Test Payment Endpoint
echo ""
echo "4️⃣ Testing Payment Endpoint:"
echo "POST /api/v1/payment/charge"
curl -s -X POST http://localhost:3000/api/v1/payment/charge \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1000,
    "currency": "usd"
  }' | echo

# Test Cache Endpoint
echo ""
echo "5️⃣ Testing Cache Endpoint:"
echo "POST /api/v1/cache"
curl -s -X POST http://localhost:3000/api/v1/cache \
  -H "Content-Type: application/json" \
  -d '{
    "key": "test-key",
    "value": "test-value"
  }' | echo

# Test Email Endpoint
echo ""
echo "6️⃣ Testing Email Endpoint:"
echo "POST /api/v1/email/send"
curl -s -X POST http://localhost:3000/api/v1/email/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "test@example.com",
    "subject": "Test Email",
    "text": "This is a test email"
  }' | echo

# Test SMS Endpoint
echo ""
echo "7️⃣ Testing SMS Endpoint:"
echo "POST /api/v1/sms/send"
curl -s -X POST http://localhost:3000/api/v1/sms/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "+1234567890",
    "message": "Test SMS"
  }' | echo

echo ""
echo "✅ Route testing completed!"
echo ""
echo "📝 Current API Structure:"
echo "├── /api/v1/health              (Health Check)"
echo "├── /api/v1/auth/*              (Authentication Routes)"
echo "│   ├── POST /register          (User Registration)"
echo "│   ├── POST /login             (User Login)"
echo "│   ├── POST /refresh-token     (Refresh JWT Token)"
echo "│   ├── POST /forgot-password   (Forgot Password)"
echo "│   ├── POST /reset-password    (Reset Password)"
echo "│   ├── GET  /verify-email      (Email Verification)"
echo "│   ├── POST /change-password   (Change Password - Protected)"
echo "│   ├── GET  /profile           (Get Profile - Protected)"
echo "│   ├── PUT  /profile           (Update Profile - Protected)"
echo "│   ├── POST /logout            (Logout - Protected)"
echo "│   ├── GET  /all               (Get All Users - Admin)"
echo "│   └── GET  /:id               (Get User by ID - Admin)"
echo "├── /api/v1/payment/*           (Payment Routes)"
echo "│   └── POST /charge            (Process Payment)"
echo "├── /api/v1/cache/*             (Cache Routes)"
echo "│   ├── POST /                  (Set Cache)"
echo "│   └── GET  /:key              (Get Cache)"
echo "├── /api/v1/email/*             (Email Routes)"
echo "│   └── POST /send              (Send Email)"
echo "└── /api/v1/sms/*               (SMS Routes)"
echo "    └── POST /send              (Send SMS)"
