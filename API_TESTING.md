# API Testing Guide

Complete testing workflow for the Student Management System APIs.

## Prerequisites

```bash
# Get an access token by logging in
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'
```

Store the `accessToken` from response for use in subsequent requests.

## Authentication APIs

### Register New User

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "password": "securepass123",
    "role": "student"
  }'
```

Expected Response (201):
```json
{
  "data": {
    "id": "uuid",
    "email": "student@example.com",
    "role": "student"
  }
}
```

### Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "password": "securepass123"
  }'
```

Expected Response (200):
```json
{
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "userId": "uuid",
    "role": "student"
  }
}
```

## Students APIs

Replace `ACCESS_TOKEN` with your actual token from login.

### Get All Students

```bash
curl -X GET "http://localhost:3001/api/students?limit=10&offset=0" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

Expected Response (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "classId": "uuid",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Get Single Student

```bash
curl -X GET http://localhost:3001/api/students/{student-id} \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

Expected Response (200):
```json
{
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "classId": "uuid",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

### Create Student

```bash
curl -X POST http://localhost:3001/api/students \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "classId": "class-uuid"
  }'
```

Expected Response (201):
```json
{
  "data": {
    "id": "new-uuid",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "classId": "class-uuid",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

### Update Student

```bash
curl -X PUT http://localhost:3001/api/students/{student-id} \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe Smith"
  }'
```

Expected Response (200):
```json
{
  "data": {
    "id": "student-id",
    "name": "Jane Doe Smith",
    "email": "jane@example.com",
    "classId": "class-uuid",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:31:00Z"
  }
}
```

### Delete Student

```bash
curl -X DELETE http://localhost:3001/api/students/{student-id} \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

Expected Response (204): No Content

## Notices APIs

### Get All Notices

```bash
curl -X GET http://localhost:3001/api/notices \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

Expected Response (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Campus Update",
      "description": "The academic calendar has been updated.",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### Create Notice

```bash
curl -X POST http://localhost:3001/api/notices \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Winter Break",
    "description": "Campus will be closed from Dec 20 to Jan 5."
  }'
```

Expected Response (201):
```json
{
  "data": {
    "id": "new-uuid",
    "title": "Winter Break",
    "description": "Campus will be closed from Dec 20 to Jan 5.",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

## PDF Report API (Go Service)

### Generate Student Report

```bash
curl -X GET http://localhost:4001/api/v1/students/{student-id}/report \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  --output student-report.pdf
```

Expected Response (200):
- Binary PDF file with `Content-Type: application/pdf`
- Saved as `student-report.pdf`

## Error Handling

### 400 Bad Request - Validation Error

```json
{
  "error": [
    {
      "code": "too_small",
      "minimum": 1,
      "type": "string",
      "path": ["name"],
      "message": "String must contain at least 1 character(s)"
    }
  ]
}
```

### 401 Unauthorized

```json
{
  "error": "Authorization required"
}
```

### 403 Forbidden

```json
{
  "error": "Insufficient permissions"
}
```

### 404 Not Found

```json
{
  "error": "Student not found"
}
```

### 500 Internal Server Error

```json
{
  "error": "Internal server error"
}
```

## Testing Workflow

### 1. Register Test User

```bash
# Register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test.user@example.com",
    "password": "TestPassword123",
    "role": "staff"
  }'

# Copy the ID for later use
```

### 2. Login

```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test.user@example.com",
    "password": "TestPassword123"
  }'

# Copy the accessToken
export TOKEN="eyJhbGc..."
```

### 3. Create Student

```bash
# Create a student
STUDENT_RESPONSE=$(curl -s -X POST http://localhost:3001/api/students \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "classId": "550e8400-e29b-41d4-a716-446655440000"
  }')

# Extract student ID (use jq if available)
STUDENT_ID=$(echo $STUDENT_RESPONSE | jq -r '.data.id')
echo "Created student: $STUDENT_ID"
```

### 4. Retrieve Student

```bash
curl -X GET http://localhost:3001/api/students/$STUDENT_ID \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Update Student

```bash
curl -X PUT http://localhost:3001/api/students/$STUDENT_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson-Smith"
  }'
```

### 6. Create Notice

```bash
curl -X POST http://localhost:3001/api/notices \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Exam Schedule Released",
    "description": "The final exam schedule for this semester has been published on the portal."
  }'
```

### 7. Get Notices

```bash
curl -X GET http://localhost:3001/api/notices \
  -H "Authorization: Bearer $TOKEN"
```

### 8. Generate PDF Report

```bash
curl -X GET http://localhost:4001/api/v1/students/$STUDENT_ID/report \
  -H "Authorization: Bearer $TOKEN" \
  --output student-$STUDENT_ID-report.pdf

# Verify PDF was created
ls -lh student-$STUDENT_ID-report.pdf
```

### 9. Delete Student

```bash
curl -X DELETE http://localhost:3001/api/students/$STUDENT_ID \
  -H "Authorization: Bearer $TOKEN"

# Verify deletion (should return 404)
curl -X GET http://localhost:3001/api/students/$STUDENT_ID \
  -H "Authorization: Bearer $TOKEN"
```

## Rate Limiting

The auth endpoints are rate-limited to 30 requests per 15 minutes.

```bash
# This should succeed
curl -X POST http://localhost:3001/api/auth/login ...

# After exceeding limit (429 Too Many Requests)
{
  "error": "Too many requests, please try again later."
}
```

## CORS Testing

Frontend requests include CORS headers:

```bash
curl -X OPTIONS http://localhost:3001/api/students \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: GET" \
  -v
```

Expected Response Headers:
```
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Credentials: true
```

## Postman Collection

Import the following into Postman:

```json
{
  "info": {
    "name": "Student Management API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/register"
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/login"
          }
        }
      ]
    },
    {
      "name": "Students",
      "item": [
        {
          "name": "Get All",
          "request": {
            "method": "GET",
            "url": "{{base_url}}/api/students"
          }
        },
        {
          "name": "Create",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/students"
          }
        }
      ]
    },
    {
      "name": "Notices",
      "item": [
        {
          "name": "Get All",
          "request": {
            "method": "GET",
            "url": "{{base_url}}/api/notices"
          }
        },
        {
          "name": "Create",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/notices"
          }
        }
      ]
    }
  ]
}
```

Set Postman variables:
- `base_url` = `http://localhost:3001`
- `token` = (obtained from login)
