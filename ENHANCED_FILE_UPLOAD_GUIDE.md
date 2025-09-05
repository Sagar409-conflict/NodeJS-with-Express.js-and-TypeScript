# File Upload Functionality

This documentation covers the file upload functionality implemented in the project, which supports database integration for better file management.

## Features

- Support for multiple file types:
  - Images (JPEG, PNG, GIF, WebP)
  - Videos (MP4, MPEG, QuickTime, AVI, WebM)
  - Documents (PDF, CSV)
- File size limits:
  - Default: 10MB (configurable)
- Storage options:
  - Local file system storage (default implementation)
  - Database metadata storage for better file management
- File organization with folders
- User association with files
- Public/private file access control
- Search and filtering capabilities

## Configuration

The file upload system is configured through environment variables in your `.env` file:

```
# Set storage path for local file storage
LOCAL_STORAGE_PATH=uploads
```

## Available Implementations

Two implementations of the file upload service are available:

1. **Simple Implementation** (`src/services/fileUploadSimple.ts`)
   - Basic file storage without database integration
   - Simple API for common file operations

2. **Enhanced Implementation** (`src/services/fileUploadEnhanced.ts`)
   - Advanced file management with database integration
   - File metadata storage in the database
   - User associations and access control
   - Search and filtering capabilities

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
- `description` (optional): Description of the file
- `isPublic` (optional): Whether the file is publicly accessible
- `metadata` (optional): JSON string with additional metadata

Response:

```json
{
  "success": true,
  "data": {
    "id": "file-uuid",
    "fileUrl": "/uploads/folder/filename.ext",
    "fileName": "original-filename.ext",
    "mimeType": "application/type",
    "size": 1024,
    "fileType": "document"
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
- `description` (optional): Description of the files
- `isPublic` (optional): Whether the files are publicly accessible
- `metadata` (optional): JSON string with additional metadata

Response:

```json
{
  "success": true,
  "data": {
    "files": [
      {
        "id": "file1-uuid",
        "fileUrl": "/uploads/folder/filename1.ext",
        "fileName": "original-filename1.ext",
        "mimeType": "application/type",
        "size": 1024,
        "fileType": "document"
      },
      {
        "id": "file2-uuid",
        "fileUrl": "/uploads/folder/filename2.ext",
        "fileName": "original-filename2.ext",
        "mimeType": "application/type",
        "size": 2048,
        "fileType": "document"
      }
    ]
  }
}
```

#### Delete a File

```
DELETE /api/v1/files
Content-Type: application/json
```

Request body:

```json
{
  "fileId": "file-uuid"
}
```

OR

```json
{
  "filePath": "/uploads/folder/filename.ext"
}
```

Response:

```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

#### Get a File URL by ID

```
GET /api/v1/files/:id
```

Parameters:

- `id`: The file ID in the database

Response:

```json
{
  "success": true,
  "data": {
    "fileUrl": "/uploads/folder/filename.ext"
  }
}
```

#### Get User Files

```
GET /api/v1/files/user/list
Authorization: Bearer <token>
```

Query Parameters:

- `type` (optional): Filter by file type (image, video, document, other)

Response:

```json
{
  "success": true,
  "data": {
    "files": [
      {
        "id": "file1-uuid",
        "originalName": "original-filename1.ext",
        "filename": "filename1.ext",
        "path": "/uploads/folder/filename1.ext",
        "mimeType": "image/jpeg",
        "size": 1024,
        "fileType": "image",
        "folder": "folder",
        "isPublic": true,
        "userId": "user-uuid",
        "description": "File description",
        "metadata": "{\"key\": \"value\"}",
        "createdAt": "2023-01-01T00:00:00.000Z",
        "updatedAt": "2023-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

## Implementation Details

### Core Components

1. **File Entity** (`src/entities/File.ts`)
   - Defines the database schema for file metadata
   - Includes relationships with User entity
   - Stores file paths, types, sizes, and other metadata

2. **File Repository** (`src/repositories/fileRepository.ts`)
   - Handles database operations for file records
   - Provides methods for finding, creating, and deleting files
   - Supports search and filtering

3. **File Upload Service** (`src/services/fileUploadEnhanced.ts`)
   - Manages file storage and retrieval logic
   - Integrates with the file repository
   - Handles file type detection and organization

4. **File Upload Controller** (`src/controllers/file/fileUploadController.ts`)
   - Implements API endpoints for file operations
   - Handles request/response logic for file uploads

5. **File Routes** (`src/routes/file/fileRoutes.ts`)
   - Defines API endpoints for file operations
   - Configures middleware for file uploads

### Using the File Upload Functionality in Your Code

To use file uploads in your own controllers:

```typescript
import multer from 'multer';
import fileUploadService from '../services/fileUploadEnhanced';

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

// In your route definition
router.post(
  '/your-upload-endpoint',
  upload.single('file'),
  yourController.handleUpload
);

// In your controller
async handleUpload(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const { originalname, buffer, mimetype } = req.file;
    const folder = req.body.folder || '';
    const userId = req.user?.id; // If user authentication is used

    const fileData = await fileUploadService.uploadFile(
      buffer,
      originalname,
      mimetype,
      {
        folder,
        userId,
        description: req.body.description,
        isPublic: req.body.isPublic === 'true',
        metadata: req.body.metadata ? JSON.parse(req.body.metadata) : undefined
      }
    );

    // Do something with fileData
    res.json({
      success: true,
      data: {
        id: fileData.id,
        fileUrl: fileData.fileUrl,
        fileName: fileData.originalName,
        mimeType: fileData.mimeType,
        size: fileData.size,
        fileType: fileData.fileType
      }
    });
  } catch (error) {
    next(error);
  }
}
```

## File Types

The system recognizes the following file types based on MIME type:

- **Image**: JPEG, PNG, GIF, WebP
- **Video**: MP4, MPEG, QuickTime, AVI, WebM
- **Document**: PDF, CSV
- **Other**: Any other MIME type

## Security Considerations

1. **File Size Limit**: Set to 10MB by default
2. **File Type Validation**: Files are categorized based on MIME type
3. **Access Control**: Files can be marked as public or private
4. **User Association**: Files can be associated with authenticated users

## Error Handling

The file upload system includes comprehensive error handling for:

- Invalid file types
- Files exceeding size limits
- Storage errors
- Missing files in requests
- Database errors

All errors are properly logged and return appropriate HTTP status codes with descriptive messages.
