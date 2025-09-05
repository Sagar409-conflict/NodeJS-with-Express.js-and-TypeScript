const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const path = require('path');

// Base URL for the API
const baseUrl = 'http://localhost:3000/api/v1';

// Function to upload a test file
async function uploadTestFile() {
  try {
    console.log('Creating and uploading a test file...');

    // Create a test file with current timestamp
    const testContent = `Test file content created at ${new Date().toISOString()}`;
    const testFilePath = path.join(__dirname, 'test-file.txt');
    fs.writeFileSync(testFilePath, testContent);

    // Create form data
    const formData = new FormData();
    formData.append('file', fs.createReadStream(testFilePath));
    formData.append('description', 'Test file for API testing');
    formData.append('isPublic', 'true');

    // Make the upload request
    const response = await axios.post(`${baseUrl}/files/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
    });

    console.log('Upload successful! File ID:', response.data.data.id);
    return response.data.data.id;
  } catch (error) {
    console.error('Error uploading file:', error.response ? error.response.data : error.message);
    throw error;
  }
}

// Function to get file info
async function getFileInfo(fileId) {
  try {
    console.log(`Getting file info for ID: ${fileId}...`);

    const response = await axios.get(`${baseUrl}/files/info/${fileId}`);
    console.log('File info:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error getting file info:', error.response ? error.response.data : error.message);
    throw error;
  }
}

// Function to test viewing the file
async function testViewFile(fileId) {
  try {
    console.log(`Testing file view endpoint for ID: ${fileId}...`);

    // We'll just check if the endpoint responds, not download the full file
    const response = await axios.get(`${baseUrl}/files/view/${fileId}`, {
      responseType: 'stream',
    });

    console.log('File view endpoint successful!');
    console.log('Content type:', response.headers['content-type']);
    console.log('Content disposition:', response.headers['content-disposition']);

    // Stop the stream since we're just testing
    response.data.destroy();

    return true;
  } catch (error) {
    console.error('Error viewing file:', error.response ? error.response.data : error.message);
    throw error;
  }
}

// Main test function
async function runTests() {
  try {
    // If a file ID is provided as a command line argument, use it
    const fileId = process.argv[2] || (await uploadTestFile());

    // Test getting file info
    await getFileInfo(fileId);

    // Test viewing the file
    await testViewFile(fileId);

    console.log('\nAll tests completed successfully!');
  } catch (error) {
    console.error('\nTest failed:', error.message);
    process.exit(1);
  }
}

// Run the tests
runTests();
