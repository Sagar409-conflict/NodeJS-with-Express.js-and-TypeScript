#!/usr/bin/env node

const https = require('https');
const http = require('http');

// Configuration
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000/api/v1/auth';
const TEST_USER = {
  username: 'testuser' + Date.now(),
  firstName: 'Test',
  lastName: 'User',
  email: `test${Date.now()}@example.com`,
  password: 'TestPass123!',
};

// Helper function to make HTTP requests
function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const protocol = options.protocol === 'https:' ? https : http;

    const req = protocol.request(options, (res) => {
      let body = '';

      res.on('data', (chunk) => {
        body += chunk;
      });

      res.on('end', () => {
        try {
          const parsedBody = JSON.parse(body);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsedBody,
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: body,
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Test functions
async function testHealthCheck() {
  console.log('\n🏥 Testing Health Check...');

  try {
    const url = new URL('http://localhost:3000/health');
    const response = await makeRequest({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.statusCode === 200) {
      console.log('✅ Health check passed');
      return true;
    } else {
      console.log('❌ Health check failed:', response.statusCode);
      return false;
    }
  } catch (error) {
    console.log('❌ Health check error:', error.message);
    return false;
  }
}

async function testRegister() {
  console.log('\n👤 Testing User Registration...');

  try {
    const url = new URL(BASE_URL + '/register');
    const response = await makeRequest(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      },
      TEST_USER,
    );

    if (response.statusCode === 201) {
      console.log('✅ User registration successful');
      console.log('📧 Check your email for verification link');
      return true;
    } else {
      console.log('❌ User registration failed:', response.statusCode);
      console.log('Response:', response.body);
      return false;
    }
  } catch (error) {
    console.log('❌ Registration error:', error.message);
    return false;
  }
}

async function testLogin() {
  console.log('\n🔐 Testing User Login...');

  try {
    const url = new URL(BASE_URL + '/login');
    const response = await makeRequest(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      },
      {
        email: TEST_USER.email,
        password: TEST_USER.password,
      },
    );

    if (response.statusCode === 200) {
      console.log('✅ User login successful');

      if (response.body.data && response.body.data.accessToken) {
        const { accessToken, refreshToken } = response.body.data;
        console.log('🎫 Access Token received (length):', accessToken.length);
        console.log('🔄 Refresh Token received (length):', refreshToken.length);
        return { accessToken, refreshToken };
      }
    } else {
      console.log('❌ User login failed:', response.statusCode);
      console.log('Response:', response.body);
      return null;
    }
  } catch (error) {
    console.log('❌ Login error:', error.message);
    return null;
  }
}

async function testProfile(accessToken) {
  console.log('\n👤 Testing Get Profile...');

  try {
    const url = new URL(BASE_URL + '/profile');
    const response = await makeRequest({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (response.statusCode === 200) {
      console.log('✅ Profile retrieved successfully');
      console.log('👤 User:', response.body.data.user.email);
      return true;
    } else {
      console.log('❌ Profile retrieval failed:', response.statusCode);
      console.log('Response:', response.body);
      return false;
    }
  } catch (error) {
    console.log('❌ Profile error:', error.message);
    return false;
  }
}

async function testRefreshToken(refreshToken) {
  console.log('\n🔄 Testing Token Refresh...');

  try {
    const url = new URL(BASE_URL + '/refresh-token');
    const response = await makeRequest(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      },
      {
        refreshToken: refreshToken,
      },
    );

    if (response.statusCode === 200) {
      console.log('✅ Token refresh successful');
      console.log('🎫 New tokens received');
      return true;
    } else {
      console.log('❌ Token refresh failed:', response.statusCode);
      console.log('Response:', response.body);
      return false;
    }
  } catch (error) {
    console.log('❌ Token refresh error:', error.message);
    return false;
  }
}

async function testForgotPassword() {
  console.log('\n🔑 Testing Forgot Password...');

  try {
    const url = new URL(BASE_URL + '/forgot-password');
    const response = await makeRequest(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      },
      {
        email: TEST_USER.email,
      },
    );

    if (response.statusCode === 200) {
      console.log('✅ Forgot password request successful');
      console.log('📧 Check email for reset link');
      return true;
    } else {
      console.log('❌ Forgot password failed:', response.statusCode);
      console.log('Response:', response.body);
      return false;
    }
  } catch (error) {
    console.log('❌ Forgot password error:', error.message);
    return false;
  }
}

async function testValidation() {
  console.log('\n🛡️ Testing Input Validation...');

  try {
    const url = new URL(BASE_URL + '/register');
    const response = await makeRequest(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      },
      {
        email: 'invalid-email',
        password: '123', // too short
      },
    );

    if (response.statusCode === 400 && response.body.errors) {
      console.log('✅ Input validation working correctly');
      console.log('🚫 Validation errors detected:', response.body.errors.length);
      return true;
    } else {
      console.log('❌ Input validation not working properly');
      return false;
    }
  } catch (error) {
    console.log('❌ Validation test error:', error.message);
    return false;
  }
}

// Main test runner
async function runTests() {
  console.log('🚀 Starting Authentication System Tests');
  console.log('=======================================');

  const results = [];

  // Test 1: Health Check
  results.push(await testHealthCheck());

  // Test 2: Input Validation
  results.push(await testValidation());

  // Test 3: User Registration
  results.push(await testRegister());

  // Test 4: User Login
  const loginResult = await testLogin();
  results.push(!!loginResult);

  if (loginResult) {
    const { accessToken, refreshToken } = loginResult;

    // Test 5: Get Profile
    results.push(await testProfile(accessToken));

    // Test 6: Refresh Token
    results.push(await testRefreshToken(refreshToken));
  } else {
    results.push(false); // Profile test
    results.push(false); // Refresh token test
  }

  // Test 7: Forgot Password
  results.push(await testForgotPassword());

  // Results Summary
  console.log('\n📊 Test Results Summary');
  console.log('=======================');

  const testNames = [
    'Health Check',
    'Input Validation',
    'User Registration',
    'User Login',
    'Get Profile',
    'Refresh Token',
    'Forgot Password',
  ];

  let passed = 0;
  results.forEach((result, index) => {
    const status = result ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} - ${testNames[index]}`);
    if (result) passed++;
  });

  console.log(`\n🎯 Tests Passed: ${passed}/${results.length}`);

  if (passed === results.length) {
    console.log('🎉 All tests passed! Authentication system is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Please check the setup and configuration.');
    console.log('📖 Refer to SETUP_GUIDE.md for troubleshooting.');
  }

  console.log('\n📝 Test User Created:');
  console.log(`   Email: ${TEST_USER.email}`);
  console.log(`   Password: ${TEST_USER.password}`);
  console.log('\n💡 You can use these credentials to test manually with Postman or curl.');
}

// Handle command line arguments
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
Authentication System Test Script

Usage: node test-auth.js [options]

Options:
  --help, -h     Show this help message
  --url <url>    Set base URL (default: http://localhost:3000/api/v1)

Examples:
  node test-auth.js
  node test-auth.js --url http://localhost:8080/api/v1

Environment Variables:
  API_BASE_URL   Set the base URL for API calls
`);
  process.exit(0);
}

// Handle URL argument
const urlIndex = process.argv.indexOf('--url');
if (urlIndex !== -1 && process.argv[urlIndex + 1]) {
  process.env.API_BASE_URL = process.argv[urlIndex + 1];
}

// Run the tests
runTests().catch(console.error);
