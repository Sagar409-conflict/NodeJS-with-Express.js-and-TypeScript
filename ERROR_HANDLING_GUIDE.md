# Enhanced Error Handling System

This document describes the enhanced error handling system implemented in this project, which provides standardized error responses, internationalization support, and a hierarchical error classification.

## Features

- **Hierarchical Error Classification**: Specialized error classes for different error types
- **Error Codes**: Standardized error codes organized by domain
- **Internationalization (i18n)**: Support for multiple languages in error messages
- **Async Error Handling**: Simplified error handling for async controllers
- **Contextual Information**: Additional context for debugging
- **Request Tracking**: Unique IDs for error tracking and correlation
- **Error Monitoring**: Integration with error monitoring services

## Error Classes

The system includes the following error classes:

- `AppError`: Base class for all application errors
- `ValidationError`: For validation failures (HTTP 400)
- `AuthenticationError`: For authentication issues (HTTP 401)
- `AuthorizationError`: For permission issues (HTTP 403)
- `NotFoundError`: For missing resources (HTTP 404)
- `ConflictError`: For conflicts with existing resources (HTTP 409)
- `RateLimitError`: For rate limiting (HTTP 429)
- `ServiceUnavailableError`: For unavailable services (HTTP 503)
- `DatabaseError`: For database-related issues (HTTP 500)

## Error Codes

Error codes follow a hierarchical structure: `DOMAIN.ERROR_TYPE[.SPECIFIC_ERROR]`

Examples:

- `USER.NOT_FOUND`
- `AUTH.INVALID_CREDENTIALS`
- `FILE.UPLOAD_FAILED`

## Using the Error System

### Creating Errors

```typescript
// Basic usage
throw new NotFoundError(ErrorCode.USER.NOT_FOUND);

// With context
throw new ConflictError(ErrorCode.USER.EMAIL_EXISTS, { email: 'user@example.com' });

// With validation details
throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
  { field: 'email', message: 'Invalid email format' },
]);
```

### Simplified Controller Error Handling

```typescript
import { asyncHandler } from '../utils/asyncHandler';

// No need for try/catch blocks
export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);

  if (!user) {
    throw new NotFoundError(ErrorCode.USER.NOT_FOUND, { userId: req.params.id });
  }

  res.json({ success: true, data: { user } });
});
```

## Internationalization (i18n)

The system automatically detects the user's preferred language from the `Accept-Language` header and translates error messages accordingly.

### Supported Languages

- English (en) - Default
- Hindi (hi)
- Spanish (es)
- More languages can be added by following the steps below

### Translation Files

Translations are stored in JSON files in the `src/locales` directory:

- `en.json`: English translations
- `hi.json`: Hindi translations
- `es.json`: Spanish translations

### Adding New Languages

1. Create a new translation file (e.g., `fr.json`) in the `src/locales` directory
2. Update the `SupportedLanguage` type in `translationService.ts`
3. Add the new language to the translations object in the `TranslationService` class

## Testing Internationalized Errors

Use the included test script to verify internationalized error responses:

```bash
node test-error-i18n.js
```

## Error Response Format

The API returns standardized error responses:

```json
{
  "success": false,
  "error": {
    "message": "User not found.",
    "status": 404,
    "details": [
      {
        "field": "id",
        "message": "User with this ID does not exist"
      }
    ]
  }
}
```

In development mode, additional debugging information is included:

```json
{
  "success": false,
  "error": {
    "message": "User not found.",
    "status": 404,
    "code": "USER.NOT_FOUND",
    "errorId": "550e8400-e29b-41d4-a716-446655440000"
  },
  "debug": {
    "stack": "...",
    "context": {
      "userId": "123"
    }
  }
}
```

## Best Practices

1. **Use Specific Error Classes**: Choose the most specific error class for the situation
2. **Use Standard Error Codes**: Use predefined error codes from the `ErrorCode` constant
3. **Include Context**: Add contextual information to help with debugging
4. **Use AsyncHandler**: Wrap controller methods with `asyncHandler` to avoid try/catch boilerplate
5. **Consistent Response Format**: Follow the standard response format for both success and error responses

## Error Monitoring

The system includes a built-in error monitoring service that can be extended to integrate with external services like Sentry, Rollbar, or other error monitoring platforms.

### Features of Error Monitoring

- **Automatic Error Capture**: All errors are automatically captured and logged
- **Unique Error IDs**: Each error gets a unique ID for tracking and correlation
- **Contextual Information**: Additional context is captured to help with debugging
- **User Tracking**: Errors can be associated with specific users when available
- **Environment Information**: Environment information is included with each error

### Integration with External Services

To integrate with an external error monitoring service:

1. Update the `errorMonitoringService.ts` file
2. Add your service's SDK as a dependency
3. Initialize the SDK in the `initialize()` method
4. Send errors to the service in the `captureError()` method
