const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');

// Base URL for the API
const baseUrl = 'http://localhost:3000/api/v1';

// Function to upload a file
async function uploadFile() {
  try {
    console.log('Uploading file...');

    // Create form data
    const formData = new FormData();
    formData.append('file', fs.createReadStream('./test.txt'));

    // Make the request
    const response = await axios.post(`${baseUrl}/files/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
    });

    console.log('Upload response:', response.data);
    return response.data.data.id; // Return the file ID
  } catch (error) {
    console.error('Error uploading file:', error.response ? error.response.data : error.message);
    throw error;
  }
}

// Function to get a file URL by ID
async function getFileUrl(fileId) {
  try {
    console.log(`Getting file URL for ID: ${fileId}...`);

    // Make the request
    const response = await axios.get(`${baseUrl}/files/${fileId}`);

    console.log('File URL response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error getting file URL:', error.response ? error.response.data : error.message);
    throw error;
  }
}

// Run the test
async function runTest() {
  try {
    // First, upload a file
    const fileId = await uploadFile();

    // Then, get the file URL by ID
    await getFileUrl(fileId);

    console.log('Test completed successfully!');
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

// If we have a file ID from command line, just test the getFileUrl endpoint
if (process.argv[2]) {
  getFileUrl(process.argv[2]).catch(console.error);
} else {
  // Otherwise, run the full test
  runTest().catch(console.error);
}
