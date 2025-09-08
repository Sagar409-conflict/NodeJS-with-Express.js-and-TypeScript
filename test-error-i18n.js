#!/usr/bin/env node
const axios = require('axios');

/**
 * Test script to demonstrate the internationalized error handling
 * Run with: node test-error-i18n.js
 */

const BASE_URL = 'http://localhost:3000/api/v1';

// Test cases with different languages and error types
const testCases = [
  { language: 'en', action: 'validation', description: 'Validation error in English' },
  { language: 'hi', action: 'validation', description: 'Validation error in Hindi' },
  { language: 'es', action: 'validation', description: 'Validation error in Spanish' },
  { language: 'en', action: 'auth', description: 'Authentication error in English' },
  { language: 'hi', action: 'auth', description: 'Authentication error in Hindi' },
  { language: 'es', action: 'auth', description: 'Authentication error in Spanish' },
  { language: 'en', action: 'notfound', description: 'Not found error in English' },
  { language: 'hi', action: 'notfound', description: 'Not found error in Hindi' },
  { language: 'es', action: 'notfound', description: 'Not found error in Spanish' },
  { language: 'en', action: 'conflict', description: 'Conflict error in English' },
  { language: 'hi', action: 'conflict', description: 'Conflict error in Hindi' },
  { language: 'es', action: 'conflict', description: 'Conflict error in Spanish' },
  { language: 'en', action: 'unknown', description: 'Unknown action error in English' },
  { language: 'hi', action: 'unknown', description: 'Unknown action error in Hindi' },
  { language: 'es', action: 'unknown', description: 'Unknown action error in Spanish' },
  // Test fallback to default language
  {
    language: 'fr',
    action: 'validation',
    description: 'Fallback to English for unsupported language',
  },
];

// Function to test a single case
async function testCase(language, action, description) {
  console.log(`\n\x1b[1mTesting: ${description}\x1b[0m`);
  try {
    const response = await axios.get(`${BASE_URL}/examples/errors`, {
      params: { action },
      headers: {
        'Accept-Language': language,
      },
    });
    console.log('Response:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    if (error.response) {
      console.log(`Status: ${error.response.status}`);
      console.log('Error response:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Error:', error.message);
    }
  }
}

// Function to run all tests
async function runTests() {
  console.log('\x1b[36m%s\x1b[0m', '=================================');
  console.log('\x1b[36m%s\x1b[0m', 'Error Handling i18n Test Script');
  console.log('\x1b[36m%s\x1b[0m', '=================================');

  for (const test of testCases) {
    await testCase(test.language, test.action, test.description);
  }

  console.log('\n\x1b[36m%s\x1b[0m', '=================================');
  console.log('\x1b[36m%s\x1b[0m', 'Tests completed');
  console.log('\x1b[36m%s\x1b[0m', '=================================');
}

// Run the tests
runTests().catch(console.error);
