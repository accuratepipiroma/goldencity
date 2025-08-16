# Notes API Documentation

## Overview
RESTful API for managing notes with full CRUD operations, built with Express.js following enterprise-level patterns.

## Base URL
```
http://localhost:3099/api/notes
```

## Endpoints

### Create Note
**POST** `/api/notes`

**Request Body:**
```json
{
  "title": "string (1-100 characters, required)",
  "content": "string (1-1000 characters, required)"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Sample Note",
    "content": "This is a sample note",
    "createdAt": "2024-01-16T10:30:00.000Z",
    "updatedAt": "2024-01-16T10:30:00.000Z"
  },
  "message": "Note created successfully"
}
```

### Get All Notes
**GET** `/api/notes`

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Sample Note",
      "content": "This is a sample note",
      "createdAt": "2024-01-16T10:30:00.000Z",
      "updatedAt": "2024-01-16T10:30:00.000Z"
    }
  ],
  "count": 1
}
```

### Get Note by ID
**GET** `/api/notes/:id`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Sample Note",
    "content": "This is a sample note",
    "createdAt": "2024-01-16T10:30:00.000Z",
    "updatedAt": "2024-01-16T10:30:00.000Z"
  }
}
```

### Update Note
**PUT** `/api/notes/:id`

**Request Body:**
```json
{
  "title": "string (1-100 characters, required)",
  "content": "string (1-1000 characters, required)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Updated Note",
    "content": "This note has been updated",
    "createdAt": "2024-01-16T10:30:00.000Z",
    "updatedAt": "2024-01-16T10:35:00.000Z"
  },
  "message": "Note updated successfully"
}
```

### Delete Note
**DELETE** `/api/notes/:id`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Deleted Note",
    "content": "This note was deleted",
    "createdAt": "2024-01-16T10:30:00.000Z",
    "updatedAt": "2024-01-16T10:35:00.000Z"
  },
  "message": "Note deleted successfully"
}
```

## Error Responses

### Validation Error (400 Bad Request)
```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "details": [
      "\"title\" is required",
      "\"content\" must be a string"
    ]
  }
}
```

### Not Found Error (404 Not Found)
```json
{
  "success": false,
  "error": {
    "message": "Note not found"
  }
}
```

### Server Error (500 Internal Server Error)
```json
{
  "success": false,
  "error": {
    "message": "Internal Server Error",
    "status": 500,
    "timestamp": "2024-01-16T10:30:00.000Z"
  }
}
```

## Features
- ✅ Full CRUD operations
- ✅ Input validation with Joi
- ✅ Centralized error handling
- ✅ Request logging
- ✅ Standardized API responses
- ✅ In-memory data storage
- ✅ Enterprise-level architecture

## Architecture
- **MVC Pattern**: Clean separation of concerns
- **Middleware Stack**: Logger, Validator, Error Handler
- **RESTful Design**: Standard HTTP methods and status codes
- **Error Handling**: Centralized with detailed error messages
- **Validation**: Schema-based validation with Joi
