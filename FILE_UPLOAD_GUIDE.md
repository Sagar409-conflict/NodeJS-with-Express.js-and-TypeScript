# File Upload Functionality

This documentation covers the file upload functionality implemented in the project, which supports both local storage and AWS S3 for file uploads.

## Features

- Support for multiple file types:
  - Images (JPEG, PNG, GIF, WebP)
  - Videos (MP4, MPEG, QuickTime, AVI, WebM)
  - Documents (PDF, CSV)
- File size limits:
  - Images: 5MB
  - Videos: 100MB
  - Documents: 10MB
- Storage options:
  - Local file system storage (for development)
  - AWS S3 cloud storage (for production)
- Upload progress tracking for large files
- Secure file handling and validation
- Integration with user profiles (profile images)

## Configuration

The file upload system is configured through environment variables in your `.env` file:

```
# AWS S3 Storage
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_S3_BUCKET=your-bucket-name
AWS_S3_URL_EXPIRATION=3600

# Set to 'true' to use local storage instead of S3 for development
USE_LOCAL_STORAGE=true
LOCAL_STORAGE_PATH=uploads
```

- For development, set `USE_LOCAL_STORAGE=true` to store files locally
- For production, set `USE_LOCAL_STORAGE=false` to use AWS S3
- Configure your AWS credentials and bucket name for S3 storage

## API Endpoints

### Generic File Upload Endpoints

#### Upload a Single File

```
POST /api/v1/files/upload
Content-Type: multipart/form-data
```

Request body:

- `file`: The file to upload (form data)
- `folder` (optional): The folder path to store the file in

Response:

```json
{
  "success": true,
  "data": {
    "fileUrl": "https://your-bucket.s3.amazonaws.com/folder/filename.ext",
    "fileName": "original-filename.ext",
    "mimeType": "application/type"
  }
}
```

#### Upload Multiple Files

```
POST /api/v1/files/upload-multiple
Content-Type: multipart/form-data
```

Request body:

- `files`: Multiple files to upload (form data)
- `folder` (optional): The folder path to store the files in

Response:

```json
{
  "success": true,
  "data": {
    "files": [
      {
        "fileUrl": "https://your-bucket.s3.amazonaws.com/folder/filename1.ext",
        "fileName": "original-filename1.ext",
        "mimeType": "application/type"
      },
      {
        "fileUrl": "https://your-bucket.s3.amazonaws.com/folder/filename2.ext",
        "fileName": "original-filename2.ext",
        "mimeType": "application/type"
      }
    ]
  }
}
```

#### Delete a File

```
DELETE /api/v1/files/delete
Content-Type: application/json
```

Request body:

```json
{
  "fileUrl": "https://your-bucket.s3.amazonaws.com/folder/filename.ext"
}
```

Response:

```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

#### Get a Signed URL for a File

```
GET /api/v1/files/signed-url/:key
```

Parameters:

- `key`: The file key/path in storage
- `expiresIn` (query, optional): Expiration time in seconds (default: 3600)

Response:

```json
{
  "success": true,
  "data": {
    "signedUrl": "https://your-bucket.s3.amazonaws.com/folder/filename.ext?..."
  }
}
```

### User Profile Image Endpoints

#### Upload Profile Image

```
POST /api/v1/auth/profile/image
Content-Type: multipart/form-data
Authorization: Bearer <token>
```

Request body:

- `image`: The image file to upload (form data)

Response:

```json
{
  "success": true,
  "message": "Profile image updated successfully",
  "data": {
    "user": {
      /* user object */
    },
    "profileImage": "https://your-bucket.s3.amazonaws.com/profile-images/user-id/image.jpg"
  }
}
```

#### Delete Profile Image

```
DELETE /api/v1/auth/profile/image
Authorization: Bearer <token>
```

Response:

```json
{
  "success": true,
  "message": "Profile image deleted successfully"
}
```

## Implementation Details

### Core Components

1. **File Upload Service** (`src/services/fileUploadService.ts`)
   - Handles file uploads to both local storage and AWS S3
   - Provides methods for uploading, deleting, and generating signed URLs

2. **File Upload Middleware** (`src/middlewares/fileUpload.ts`)
   - Uses Multer to handle multipart/form-data
   - Validates file types and sizes
   - Provides reusable middleware functions for different upload scenarios

3. **File Upload Controller** (`src/controllers/file/fileUploadController.ts`)
   - Implements API endpoints for file operations
   - Handles request/response logic for file uploads

4. **Profile Image Controller** (`src/controllers/profileImageController.ts`)
   - Handles user profile image uploads and deletions
   - Integrates with the user service

### Using the File Upload Functionality in Your Code

To use file uploads in your own controllers:

```typescript
import fileUploadMiddleware from '../middlewares/fileUpload';
import fileUploadService from '../services/fileUploadService';

// In your route definition
router.post(
  '/your-upload-endpoint',
  fileUploadMiddleware.uploadSingleFile('fieldName'),
  yourController.handleUpload
);

// In your controller
async handleUpload(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const { originalname, buffer, mimetype } = req.file;
    const fileUrl = await fileUploadService.uploadFile(
      buffer,
      originalname,
      mimetype,
      { folder: 'your-folder' }
    );

    // Do something with fileUrl
    res.json({ success: true, fileUrl });
  } catch (error) {
    next(error);
  }
}
```

## Error Handling

The file upload system includes comprehensive error handling for:

- Invalid file types
- Files exceeding size limits
- Storage service errors
- Missing files in requests

All errors are properly logged and return appropriate HTTP status codes with descriptive messages.
