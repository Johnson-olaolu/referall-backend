# Authentication System

## Overview

Complete authentication system with PassportJS, JWT, and role-based access control.

## Features

- User registration with automatic referral code generation
- Login with email and password
- JWT token authentication
- Role-based access control
- Protected routes

## Endpoints

### Register

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "StrongPass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "user",
    "referralCode": "ABC12345"
  }
}
```

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "StrongPass123!"
}
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "user",
    "referralCode": "ABC12345"
  }
}
```

## Protected Routes

### Using JWT Guard

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('profile')
export class ProfileController {
  @UseGuards(JwtAuthGuard)
  @Get()
  getProfile(@CurrentUser() user: any) {
    return user;
  }
}
```

### Using Role-Based Access Control

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { USER_ROLES } from '../utils/constants';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  @Get('dashboard')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN)
  getDashboard() {
    return { message: 'Admin dashboard' };
  }
}
```

## Authentication Headers

For protected routes, include the JWT token in the Authorization header:

```http
GET /protected-route
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Password Requirements

Passwords must meet the following criteria:

- Minimum 8 characters
- At least 1 lowercase letter
- At least 1 uppercase letter
- At least 1 number
- At least 1 special symbol

## User Roles

- `user` - Regular users (automatically assigned on registration, receives referral code)
- `staff` - Staff members
- `admin` - Administrators
- `superadmin` - Super administrators

## Decorators

### @CurrentUser()

Get the currently authenticated user in your controller:

```typescript
@Get('me')
@UseGuards(JwtAuthGuard)
getMe(@CurrentUser() user: any) {
  return user;
}
```

### @Roles()

Restrict access to specific roles:

```typescript
@Roles(USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
@Delete(':id')
deleteUser(@Param('id') id: string) {
  // Only admins and super admins can access
}
```

## Guards

### JwtAuthGuard

Validates JWT token and populates request.user

### LocalAuthGuard

Validates email and password for login

### RolesGuard

Checks if user has required role(s)

## Error Responses

### Invalid Credentials (401)

```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

### User Already Exists (409)

```json
{
  "statusCode": 409,
  "message": "User with this email already exists",
  "error": "Conflict"
}
```

### Forbidden (403)

```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```
