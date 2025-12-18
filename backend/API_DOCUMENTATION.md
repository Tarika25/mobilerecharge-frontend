# Mobile Recharge API Documentation

## Base URL
`http://localhost:5000`

## Authentication
Use Bearer token in Authorization header: `Bearer YOUR_TOKEN_HERE`

## Endpoints

### Authentication (Public)
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user

### Users (Protected)
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)

### Recharge Plans
- `GET /api/plans` - Get all plans (Public)
- `GET /api/plans/:id` - Get plan by ID (Public)
- `POST /api/plans` - Create plan (Admin only)
- `PUT /api/plans/:id` - Update plan (Admin only)
- `DELETE /api/plans/:id` - Delete plan (Admin only)

## Sample Requests

### Register User
```json
{
  "username": "admin",
  "name": "Admin User",
  "email": "admin@test.com",
  "phone": "9876543210",
  "password": "admin123",
  "role": "Admin"
}
```

### Create Plan
```json
{
  "planName": "Basic Plan",
  "operator": "Jio",
  "price": 199,
  "validity": 28,
  "description": "Basic recharge plan"
}
```

## Features Implemented
✅ JWT Authentication
✅ Password Encryption (bcrypt)
✅ Role-based Authorization
✅ CRUD Operations
✅ Input Validation
✅ Error Handling