# API Standards

This document defines the API response and error-handling conventions
used across the backend. All new endpoints MUST follow these standards.

---

## Success Response Format

All successful responses return HTTP 2xx and follow this structure:


### Rules

- `success` is always `true`.
- `data` contains the response payload (object or array).
- `message` is optional, used for simple confirmations.
- `meta` is optional, used for pagination, counts, etc.

### Examples

```json
// Single resource
{
  "success": true,
  "data": {
    "id": 123,
    "name": "Example"
  }
}

// List with pagination
{
  "success": true,
  "data": [
    { "id": 1 },
    { "id": 2 }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 45
  }
}
```

---

## Error Response Format

All errors return HTTP 4xx or 5xx and follow this structure:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": null
  }
}
```

### Rules

- `success` is always `false`.
- `error.code` is a unique snake_case string identifying the error type.
- `error.message` is a short, user-facing message.
- `error.details` is optional, used for validation errors or extra context.

### Error Types

| Type | Status | When to Use |
|------|--------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input, missing fields, invalid formats |
| `NOT_FOUND` | 404 | Resource does not exist |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `CONFLICT` | 409 | Resource already exists (e.g., duplicate email) |
| `RATE_LIMIT` | 429 | Too many requests |
| `INTERNAL_SERVER_ERROR` | 500 | Unexpected server errors |

### Examples

```json
// Validation error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request payload",
    "details": [
      { "field": "email", "issue": "Invalid email format" }
    ]
  }
}

// Not found
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "User not found"
  }
}

// Internal server error
{
  "success": false,
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "Something went wrong"
  }
}
```

---

## Error Handling Flow

1. **Controller**: Catch errors and throw `ApiError` instances.
2. **Middleware**: `errorHandler` catches `ApiError` and returns formatted error response.
3. **Global Handler**: Uncaught errors are caught and returned as 500.

### Creating Errors

```javascript
// In controller
import { ApiError } from '../utils/apiError.js';

if (!user) {
  throw new ApiError(404, 'NOT_FOUND', 'User not found');
}
```

### Error Middleware

```javascript
// src/middlewares/error.middleware.js
export const errorHandler = (err, req, res, next) => {
  if (err.isOperational) {
    return res.status(err.status).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details || null,
      },
    });
  }

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Something went wrong',
    },
  });
};
```

---

## Best Practices

### ✅ Do

- Use `successResponse()` for all successful responses.
- Use `errorResponse()` or `ApiError` for all errors.
- Keep error codes consistent and uppercase.
- Use `meta` for pagination and counts.
- Keep messages short and user-friendly.

### ❌ Don't

- Return raw database errors to clients.
- Use generic error messages without codes.
- Mix response formats.
- Expose stack traces in production.
- Return HTTP 200 for errors (always use appropriate 4xx/5xx status).

---

## Common Patterns

### Pagination

```javascript
// Controller
const { data, total } = await getUsers(req.query);

successResponse(res, data, null, {
  page: req.query.page,
  limit: req.query.limit,
  total,
  totalPages: Math.ceil(total / req.query.limit)
});

// Response
{
  "success": true,
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

### Validation Errors

```javascript
// Controller
const { errors } = validateUser(req.body);

if (errors.length > 0) {
  throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid input', errors);
}

// Response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      { "field": "email", "issue": "Invalid email format" }
    ]
  }
}
```

---

## Implementation

### Helper Functions

```javascript
// src/utils/response.js
export const successResponse = (res, data, message = null, meta = {}) => {
  return res.json({
    success: true,
    data,
    message,
    meta,
  });
};

export const errorResponse = (res, status, code, message, details = null) => {
  return res.status(status).json({
    success: false,
    error: {
      code,
      message,
      details,
    },
  });
};
```

### Error Class

```javascript
// src/utils/apiError.js
export class ApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }
}
```

---

## Testing

### Unit Tests

```javascript
// Test success response
test('should return success response', () => {
  const res = mockResponse();
  successResponse(res, { id: 1 }, 'Created');
  expect(res.json).toHaveBeenCalledWith({
    success: true,
    data: { id: 1 },
    message: 'Created',
  });
});

// Test error response
test('should return error response', () => {
  const res = mockResponse();
  errorResponse(res, 404, 'NOT_FOUND', 'User not found');
  expect(res.status).toHaveBeenCalledWith(404);
  expect(res.json).toHaveBeenCalledWith({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'User not found',
    },
  });
});
```


