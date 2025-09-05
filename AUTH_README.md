# User Authentication System

This document provides comprehensive information about the user authentication system implemented in this Node.js/Express.js/TypeScript project.

## Features

- **User Registration** with email verification
- **Login/Logout** with JWT tokens
- **Password Management** (change, forgot, reset)
- **Refresh Token** mechanism for secure token management
- **Profile Management** (get, update profile)
- **Strong Password Validation** using Zod
- **TypeORM** with PostgreSQL integration
- **Email Service** integration (Nodemailer, SendGrid, AWS SES)
- **Role-based Authorization**
- **Comprehensive Error Handling**

## API Endpoints

### Public Routes (No Authentication Required)

#### Register User

```
POST /api/v1/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phone": "+1234567890" // optional
}
```

#### Login

```
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

#### Refresh Token

```
POST /api/v1/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "your_refresh_token_here"
}
```

#### Forgot Password

```
POST /api/v1/auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}
```

#### Reset Password

```
POST /api/v1/auth/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "newPassword": "NewSecurePass123!"
}
```

#### Verify Email

```
GET /api/v1/auth/verify-email?token=verification_token
```

### Protected Routes (Authentication Required)

All protected routes require the `Authorization` header:

```
Authorization: Bearer your_access_token_here
```

#### Change Password

```
POST /api/v1/auth/change-password
Authorization: Bearer your_access_token_here
Content-Type: application/json

{
  "currentPassword": "SecurePass123!",
  "newPassword": "NewSecurePass123!"
}
```

#### Get Profile

```
GET /api/v1/auth/profile
Authorization: Bearer your_access_token_here
```

#### Update Profile

```
PUT /api/v1/auth/profile
Authorization: Bearer your_access_token_here
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "address": "123 Main St, City, Country"
}
```

#### Logout

```
POST /api/v1/auth/logout
Authorization: Bearer your_access_token_here
```

### Admin Routes (Admin Role Required)

#### Get All Users

```
GET /api/v1/users?page=1&limit=10
Authorization: Bearer admin_access_token_here
```

#### Get User by ID

```
GET /api/v1/users/:id
Authorization: Bearer admin_access_token_here
```

## Password Requirements

Passwords must meet the following criteria:

- Minimum 8 characters, maximum 128 characters
- At least 1 uppercase letter (A-Z)
- At least 1 lowercase letter (a-z)
- At least 1 number (0-9)
- At least 1 special character (@$!%\*?&)

## Response Format

All API responses follow this format:

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message",
  "status": 400,
  "errors": [
    // For validation errors
    {
      "path": "body.email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

## Authentication Flow

### 1. Registration Flow

1. User submits registration data
2. System validates input using Zod schemas
3. Password is hashed using bcrypt
4. User record is created in database
5. Email verification token is generated
6. Verification email is sent
7. User clicks verification link to activate account

### 2. Login Flow

1. User submits email/password
2. System validates credentials
3. Access token (15 minutes) and refresh token (7 days) are generated
4. Tokens are returned to client
5. Last login timestamp is updated

### 3. Token Refresh Flow

1. Client sends refresh token when access token expires
2. System validates refresh token
3. New access and refresh tokens are generated
4. Old refresh token is invalidated

### 4. Password Reset Flow

1. User requests password reset with email
2. Reset token is generated and stored (hashed)
3. Reset email is sent with token
4. User clicks reset link and submits new password
5. Password is updated and reset token is cleared

## Security Features

- **Password Hashing**: bcrypt with 12 rounds
- **JWT Tokens**: Separate secrets for access and refresh tokens
- **Token Expiration**: Short-lived access tokens with refresh mechanism
- **Password Reset Tokens**: Cryptographically secure tokens with expiration
- **Email Verification**: Required for account activation
- **Input Validation**: Comprehensive validation using Zod schemas
- **SQL Injection Protection**: TypeORM parameterized queries
- **Rate Limiting**: Recommended to add rate limiting middleware
- **CORS**: Configure CORS for production
- **Security Headers**: Basic security headers included

## Database Schema

The User entity includes these fields:

```typescript
{
  id: string (UUID)
  username: string (unique)
  firstName: string
  lastName: string
  email: string (unique)
  phone?: string
  password: string (hashed)
  isActive: boolean (default: true)
  isVerified: boolean (default: false)
  role: string (default: 'user')
  createdAt: Date
  updatedAt: Date
  lastLogin?: Date
  profileImage?: string
  address?: string
  referralCode?: string
  socialProvider?: string
  refreshToken?: string
  resetPasswordToken?: string
  resetPasswordExpires?: Date
  emailVerificationToken?: string
  emailVerificationExpires?: Date
}
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Required
JWT_SECRET=your_very_long_jwt_secret_key_here_at_least_32_characters
JWT_REFRESH_SECRET=your_very_long_refresh_secret_key_here_at_least_32_characters
TYPEORM_PASSWORD=your_database_password
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Optional (with defaults)
TYPEORM_HOST=localhost
TYPEORM_PORT=5432
TYPEORM_USER=postgres
TYPEORM_DB=nodejs_boilerplate
```

## Error Codes

- `400` - Bad Request (validation errors, invalid input)
- `401` - Unauthorized (invalid credentials, expired tokens)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (user not found)
- `409` - Conflict (duplicate email/username)
- `500` - Internal Server Error

## Middleware

### Authentication Middleware

- `authenticate`: Verifies JWT token and attaches user to request
- `authorize(roles)`: Checks if user has required role
- `optionalAuth`: Optional authentication (sets user if token is valid)

### Validation Middleware

- `validateRequest(schema)`: Validates request body using Zod schemas

## Usage Examples

### Frontend Integration

```javascript
// Login
const loginResponse = await fetch('/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123',
  }),
});

const { data } = await loginResponse.json();
const { accessToken, refreshToken } = data;

// Store tokens
localStorage.setItem('accessToken', accessToken);
localStorage.setItem('refreshToken', refreshToken);

// Make authenticated requests
const profileResponse = await fetch('/api/v1/auth/profile', {
  headers: {
    Authorization: `Bearer ${accessToken}`,
  },
});
```

## Testing

Use tools like Postman, Insomnia, or curl to test the endpoints:

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","firstName":"Test","lastName":"User","email":"test@example.com","password":"TestPass123!"}'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123!"}'
```

## Best Practices

1. **Store tokens securely** (httpOnly cookies recommended for production)
2. **Implement rate limiting** for auth endpoints
3. **Use HTTPS** in production
4. **Configure CORS** properly
5. **Monitor failed login attempts**
6. **Implement account lockout** after multiple failed attempts
7. **Use environment variables** for all secrets
8. **Regular security audits** of dependencies
9. **Log security events** for monitoring
10. **Implement 2FA** for enhanced security (future enhancement)

## Future Enhancements

- Two-Factor Authentication (2FA)
- OAuth integration (Google, Facebook, etc.)
- Account lockout after failed attempts
- Password history tracking
- Session management
- Device tracking
- Audit logging
- Advanced role-based permissions
