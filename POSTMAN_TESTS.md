# Postman API Tests - Todo Task Management API

This folder contains comprehensive Postman collections and environment configurations for testing the Todo Task Management API.

## Files Included

- **Todo-API.postman_collection.json** - Complete API collection with all endpoints and test scripts
- **Todo-API-Environment.postman_environment.json** - Environment configuration file with variables

## Setup Instructions

### 1. Import Collection & Environment

1. Open Postman
2. Click **Import** (top-left corner)
3. Select **Upload Files** tab
4. Upload both files:
   - `Todo-API.postman_collection.json`
   - `Todo-API-Environment.postman_environment.json`

### 2. Set Environment

1. In Postman, click the environment dropdown (top-right)
2. Select **Todo API Environment**

### 3. Configure Base URL

1. Click **Environments** on the left sidebar
2. Select **Todo API Environment**
3. Update the `base_url` variable if needed:
   - Default: `http://localhost:3000/api/v1`
   - Update if your API runs on a different host/port

## Testing Workflow

### Phase 1: Authentication Tests
Run these first to generate tokens:

1. **Register New User** - Creates a test user
   - Auto-generates unique email with timestamp
   - Saves `newUserId` to environment
   
2. **Login with Admin** - Authenticate as admin
   - Email: `admin@todo.com`
   - Password: `admin123`
   - Saves `adminToken` to environment
   
3. **Login with Regular User** - Authenticate as regular user
   - Uses the email from Register request
   - Saves `userToken` to environment

### Phase 2: User Management Tests
These require `adminToken`:

1. **Get All Users** - Retrieve paginated user list
2. **Get User by ID** - Retrieve specific user details

### Phase 3: Task Management Tests
These demonstrate admin and user workflows:

#### Admin Operations (require `adminToken`):
1. **Create Task** - Create new task
   - Auto-generates unique task title
   - Saves `taskId` to environment
   
2. **Get All Tasks** - List all tasks (paginated)
3. **Get Tasks by Status** - Filter tasks by status (pending, in_progress, on_hold, completed)
4. **Update Task** - Update task details and status
5. **Delete Task** - Delete a task

#### User Operations (require `userToken`):
1. **Get My Tasks** - Users can only see their assigned tasks

### Phase 4: Error Scenarios
Test error handling:

1. **Unauthorized - No Token** - Missing auth header (401)
2. **Forbidden - User accessing Admin endpoint** - Insufficient permissions (403)
3. **Bad Request - Invalid Email** - Validation error (400)
4. **Not Found - Non-existent Task** - Resource not found (404)

## Request Variables (Auto-populated)

- `{{base_url}}` - API base URL
- `{{adminToken}}` - JWT token for admin user (auto-saved)
- `{{userToken}}` - JWT token for regular user (auto-saved)
- `{{taskId}}` - Last created task ID (auto-saved)
- `{{userId}}` - User ID for operations
- `{{uniqueEmail}}` - Auto-generated unique email
- `{{taskTitle}}` - Auto-generated task title

## Running Tests

### Option 1: Run Individual Tests
- Click any request and press **Send**
- Check response status and body
- View test results in the **Tests** tab

### Option 2: Run Collection Runner
1. Click **Collections** on the left sidebar
2. Right-click **Todo Task Management API**
3. Select **Run Collection**
4. Configure:
   - **Environment**: Select "Todo API Environment"
   - **Iterations**: 1 (or more for load testing)
   - **Delay**: 100ms (optional)
5. Click **Run Todo Task Management API**

### Test Results
- ✅ Green checks indicate passing tests
- ❌ Red marks indicate failing tests
- View detailed logs in the runner console

## Automated Tests Included

Each request includes test scripts that validate:
- ✓ Correct HTTP status codes
- ✓ Response structure and required fields
- ✓ Data validation
- ✓ Auto-save important values to environment variables

## Common Issues & Solutions

### Issue: "Cannot read property 'access_token' of undefined"
**Solution**: Run "Login with Admin" first to generate token

### Issue: 401 Unauthorized
**Solution**: 
- Ensure token is set in environment
- Check if token has expired
- Re-run login request

### Issue: 403 Forbidden
**Solution**: 
- Admin endpoints require admin role
- Use `{{adminToken}}` for admin operations
- Use `{{userToken}}` only for "Get My Tasks"

### Issue: 400 Bad Request
**Solution**:
- Validate email format (must be valid email)
- Check required fields are populated
- Ensure UUIDs are valid format

### Issue: "Unique constraint failed"
**Solution**: 
- Email must be unique
- Use the auto-generated email from Register request

## Task Status Values

When updating tasks, use these status values:
- `pending` (default)
- `in_progress`
- `on_hold`
- `completed`

## API Documentation

### Authentication Endpoints
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token

### User Endpoints
- `GET /users` - List all users (admin only)
- `GET /users/:id` - Get user by ID (admin only)

### Task Endpoints
- `POST /tasks` - Create task (admin only)
- `GET /tasks` - List all tasks (admin only)
- `GET /tasks?status=pending` - Filter by status
- `PATCH /tasks/:id` - Update task (admin only)
- `DELETE /tasks/:id` - Delete task (admin only)
- `GET /tasks/my-tasks` - Get user's assigned tasks

## Headers Required

### Authentication
All protected endpoints require:
```
Authorization: Bearer {{adminToken}}
```

### Content Type
For POST/PATCH requests:
```
Content-Type: application/json
```

## Example Workflow

1. **Start server**: `npm start:dev` (terminal)
2. **Import collection** in Postman
3. **Set environment** to "Todo API Environment"
4. **Run Authentication tests**:
   - Register New User
   - Login with Admin (saves token)
5. **Get Users**:
   - Get All Users (requires adminToken)
6. **Manage Tasks**:
   - Create Task (auto-saves taskId)
   - Update Task (uses taskId from step above)
   - Get All Tasks
   - Delete Task

## Tips & Tricks

### Reusing Responses
1. Click **Body** tab on any response
2. Right-click any value
3. Select **Set as variable** to save for later use

### Debugging Requests
1. Click **Console** button (bottom-left)
2. Run request
3. View full request/response details in console

### Organizing Requests
- Expand/collapse folders for better organization
- Use **Pre-request Scripts** to set up data before tests
- Use **Tests** to verify responses and populate variables

## Contact & Support

For API issues, check:
- Backend logs in terminal
- Database connectivity
- Environment variables (JWT_SECRET, etc.)

For Postman issues:
- Check Postman documentation: https://learning.postman.com
- Verify collection syntax
- Test requests individually before running collection

---

**Last Updated**: April 2025
**API Version**: 1.0.0
**Postman Version**: 11.0.0+
