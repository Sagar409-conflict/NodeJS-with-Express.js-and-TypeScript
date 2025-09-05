# Setup Guide for User Authentication System

This guide will help you set up the complete user authentication system with PostgreSQL and email services.

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn
- Email service account (Gmail, SendGrid, or AWS SES)

## 1. Database Setup

### Install PostgreSQL

**Windows:**

1. Download PostgreSQL from https://www.postgresql.org/download/windows/
2. Run the installer and follow the setup wizard
3. Remember the password you set for the `postgres` user

**macOS:**

```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE nodejs_boilerplate;

# Create user (optional)
CREATE USER your_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE nodejs_boilerplate TO your_user;

# Exit
\q
```

## 2. Environment Configuration

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. Update the `.env` file with your configuration:

```bash
# Server Configuration
NODE_ENV=development
PORT=3000

# Database Configuration (PostgreSQL - default)
TYPEORM_HOST=localhost
TYPEORM_PORT=5432
TYPEORM_USER=postgres
TYPEORM_PASSWORD=your_actual_database_password
TYPEORM_DB=nodejs_boilerplate

# For SQLite (optional fallback)
# USE_SQLITE=true
# SQLITE_DB=./data/database.sqlite

# JWT Configuration (Generate strong secrets)
JWT_SECRET=your_very_long_jwt_secret_key_here_at_least_32_characters_long_and_random
JWT_REFRESH_SECRET=your_very_long_refresh_secret_key_here_at_least_32_characters_long_and_random

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Email Configuration (Choose one)

# Option 1: Gmail (Recommended for development)
EMAIL_PROVIDER=nodemailer
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_app_password  # Generate this from Google Account settings
SMTP_FROM_EMAIL=your_gmail@gmail.com

# Option 2: SendGrid
# EMAIL_PROVIDER=sendgrid
# SENDGRID_API_KEY=your_sendgrid_api_key
# SENDGRID_FROM_EMAIL=your_verified_email@domain.com

# Option 3: AWS SES
# EMAIL_PROVIDER=ses
# SES_REGION=us-east-1
# SES_ACCESS_KEY_ID=your_access_key
# SES_SECRET_ACCESS_KEY=your_secret_key
# SES_FROM_EMAIL=your_verified_email@domain.com
```

## 3. Gmail App Password Setup (If using Gmail)

1. Go to Google Account settings: https://myaccount.google.com/
2. Security → 2-Step Verification (enable if not enabled)
3. Security → App passwords
4. Generate an app password for "Mail"
5. Use this password in `SMTP_PASS` environment variable

## 4. Install Dependencies

```bash
npm install
```

## 5. Generate JWT Secrets

You can generate secure secrets using Node.js:

```bash
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
```

## 6. Start the Server

```bash
npm run dev
```

The server should start successfully and you should see:

```
Server running on port 3000
TypeORM Data Source has been initialized successfully.
```

## 7. Test the API

### Health Check

```bash
curl http://localhost:3000/api/v1/health
```

### Register a User

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "password": "TestPass123!"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'
```

## 8. Troubleshooting

### Database Connection Issues

1. **Check PostgreSQL is running:**

```bash
# Windows
services.msc (look for PostgreSQL service)

# macOS/Linux
sudo systemctl status postgresql
```

2. **Test database connection:**

```bash
psql -h localhost -p 5432 -U postgres -d nodejs_boilerplate
```

3. **Check environment variables:**
   - Ensure `.env` file is in the root directory
   - Verify database credentials match your PostgreSQL setup

### Email Issues

1. **Gmail authentication error:**
   - Enable 2-Step Verification
   - Use App Password instead of regular password
   - Check "Less secure app access" is enabled (if not using 2FA)

2. **Email not sending:**
   - Check SMTP settings
   - Verify email provider credentials
   - Check firewall/antivirus blocking ports

### Common Errors

1. **"Cannot find module" errors:**

```bash
rm -rf node_modules package-lock.json
npm install
```

2. **TypeORM entity not found:**
   - Ensure entities are properly exported
   - Check entity file paths in typeorm.ts

3. **JWT secret not set:**
   - Verify `JWT_SECRET` and `JWT_REFRESH_SECRET` in .env
   - Restart the server after updating .env

## 9. Production Deployment

### Additional Environment Variables for Production

```bash
NODE_ENV=production

# Database (use connection string for cloud databases)
DATABASE_URL=postgresql://user:password@host:port/database

# Security
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# Email (use production email service)
EMAIL_PROVIDER=sendgrid  # or ses
```

### Security Checklist

- [ ] Use strong JWT secrets (32+ characters)
- [ ] Enable CORS for specific domains only
- [ ] Use HTTPS in production
- [ ] Set up rate limiting
- [ ] Use environment variables for all secrets
- [ ] Enable database SSL connections
- [ ] Set up monitoring and logging
- [ ] Regular security audits

## 10. Database Migrations (Future)

For production, consider setting up proper database migrations:

1. Set `synchronize: false` in typeorm.ts
2. Generate migrations:

```bash
npm run typeorm migration:generate -- -n CreateUserTable
```

3. Run migrations:

```bash
npm run typeorm migration:run
```

## Support

If you encounter issues:

1. Check the logs in the terminal
2. Verify all environment variables are set correctly
3. Ensure PostgreSQL is running and accessible
4. Test database connection separately
5. Check the AUTH_README.md for API documentation

## Next Steps

After successful setup:

1. Test all authentication endpoints
2. Integrate with your frontend application
3. Set up proper error monitoring (e.g., Sentry)
4. Configure logging for production
5. Set up backup strategies for the database
6. Implement additional security measures as needed
