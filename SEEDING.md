# Seeding Guide

This guide explains how to seed the database with initial data including a super admin user and default settings.

## Prerequisites

Make sure you have configured the following environment variables in your `.env` file:

```env
SUPER_ADMIN_EMAIL=admin@referall.com
SUPER_ADMIN_PASSWORD=SuperSecurePassword123!
```

## Running the Seeder

To seed the database, run:

```bash
npm run seed
```

This will:

1. Create a super admin user with the credentials from your environment variables
2. Seed default settings:
   - `defaultCurrency`: USD (Default currency for the platform)
   - `referralRate`: 5 (Referral commission rate in percentage)

## What Gets Seeded

### Super Admin User

- **Email**: From `SUPER_ADMIN_EMAIL` environment variable
- **Password**: From `SUPER_ADMIN_PASSWORD` environment variable (hashed with bcrypt)
- **Role**: SUPER_ADMIN
- **Email Verified**: true

### Default Settings

- **defaultCurrency**: USD - The default currency used throughout the platform
- **referralRate**: 5 - The percentage rate for referral commissions

## Idempotent Seeding

The seeder is idempotent, meaning:

- If the super admin already exists, it will skip creating a new one
- If a setting already exists, it will skip creating it
- You can safely run the seeder multiple times without creating duplicates

## Settings Management

### Available Endpoints

#### Create a Setting

```http
POST /settings
Content-Type: application/json

{
  "key": "newSetting",
  "value": "someValue",
  "description": "Optional description"
}
```

#### Get All Settings

```http
GET /settings
```

#### Get Setting by ID

```http
GET /settings/:id
```

#### Get Setting by Key

```http
GET /settings/key/:key
```

#### Update a Setting

```http
PATCH /settings/:id
Content-Type: application/json

{
  "value": "updatedValue",
  "description": "Updated description"
}
```

#### Delete a Setting (Soft Delete)

```http
DELETE /settings/:id
```

## Notes

- The super admin password is hashed using bcrypt with a salt factor of 10
- Settings use soft delete (isDeleted flag) instead of hard delete
- All settings have unique keys to prevent duplicates
