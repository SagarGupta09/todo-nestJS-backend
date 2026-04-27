# Postman Quick Reference - Todo API Tests

## 🚀 Quick Start (5 minutes)

```
1. Import Todo-API.postman_collection.json in Postman
2. Set environment to "Todo API Environment"
3. Run: Authentication > Login with Admin
4. Run: Tasks > Create Task
5. Run: Tasks > Get All Tasks
```

## 📋 Test Checklist

### Before You Start
- [ ] Postman installed
- [ ] Todo API running (`npm start:dev`)
- [ ] MySQL database connected
- [ ] Files imported

### Authentication Flow
- [ ] Register New User
- [ ] Login with Admin
- [ ] Login with Regular User

### Happy Path (Success Cases)
- [ ] Create Task (as admin)
- [ ] Get All Users
- [ ] Get User by ID
- [ ] Get All Tasks
- [ ] Get Tasks by Status
- [ ] Update Task
- [ ] Get My Tasks (as user)
- [ ] Delete Task

### Error Scenarios
- [ ] Unauthorized (no token)
- [ ] Forbidden (user → admin endpoint)
- [ ] Bad Request (invalid email)
- [ ] Not Found (deleted task)

## 🔐 Authentication Details

### Admin Account
```
Email: admin@todo.com
Password: admin123
Role: ADMIN
Default Token Var: {{adminToken}}
```

### Test User Account
```
Email: (auto-generated from Register request)
Password: password123
Role: USER
Default Token Var: {{userToken}}
```

### Getting Tokens
```
1. POST /auth/login with credentials
2. Token auto-saves to environment variable
3. Use in Authorization header: Bearer {{adminToken}}
```

## 📝 Sample Request Bodies

### Register User
```json
{
  "name": "Test User",
  "email": "user@example.com",
  "password": "password123",
  "role": "USER"
}
```

### Login
```json
{
  "email": "admin@todo.com",
  "password": "admin123"
}
```

### Create Task (Admin Only)
```json
{
  "title": "Task Title",
  "description": "Task description",
  "assignedUserId": "user-uuid-here"
}
```

### Update Task
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "status": "in_progress"
}
```

## 🎯 Common Task Statuses

| Status | Description |
|--------|-------------|
| `pending` | Default, not started |
| `in_progress` | Currently being worked on |
| `on_hold` | Paused temporarily |
| `completed` | Finished |

## 🔗 Endpoint Summary

### 🔓 Public (No Auth)
```
POST   /auth/register    - Create account
POST   /auth/login       - Get JWT token
```

### 🔒 Admin Only
```
GET    /users            - List all users (paginated)
GET    /users/:id        - Get specific user
POST   /tasks            - Create task
GET    /tasks            - List all tasks (paginated)
GET    /tasks?status=... - Filter by status
PATCH  /tasks/:id        - Update task
DELETE /tasks/:id        - Delete task
```

### 👤 User Only
```
GET    /tasks/my-tasks   - Get assigned tasks (paginated)
```

## 📊 Query Parameters

### Pagination (GET /users, /tasks)
```
page=1        - Page number (default: 1)
limit=10      - Items per page (default: 10, max: 100)
```

### Task Filtering
```
status=pending      - Get pending tasks
status=in_progress  - Get in-progress tasks
status=on_hold      - Get on-hold tasks
status=completed    - Get completed tasks
```

Example: `GET /tasks?status=pending&page=1&limit=20`

## ⚙️ Environment Variables

| Variable | Purpose | Auto-Set By |
|----------|---------|------------|
| `base_url` | API endpoint | Manual (default: localhost:3000/api/v1) |
| `adminToken` | Admin JWT | Login with Admin |
| `userToken` | User JWT | Login with Regular User |
| `taskId` | Last created task | Create Task |
| `userId` | Specific user ID | Manual input |
| `uniqueEmail` | Unique test email | Register New User |
| `taskTitle` | Unique task title | Create Task |
| `newUserId` | New registered user | Register New User |

## 🧪 Running Tests

### Method 1: Send Individual Request
```
1. Click request name
2. Press "Send" button (or Ctrl+Enter)
3. View response in panel below
4. Check "Tests" tab for test results
```

### Method 2: Collection Runner
```
1. Right-click collection
2. Select "Run Collection"
3. Choose environment
4. Set iterations and delay
5. Click "Run"
6. View results in runner window
```

### Method 3: Command Line (Newman)
```bash
# Install Newman (CLI for Postman)
npm install -g newman

# Run collection
newman run Todo-API.postman_collection.json \
  -e Todo-API-Environment.postman_environment.json \
  -n 5  # 5 iterations
```

## ✅ Expected Status Codes

| Endpoint | Method | Success | Error |
|----------|--------|---------|-------|
| /auth/register | POST | 201 | 400 |
| /auth/login | POST | 200 | 401 |
| /users | GET | 200 | 401, 403 |
| /users/:id | GET | 200 | 401, 403, 404 |
| /tasks | POST | 201 | 400, 401, 403 |
| /tasks | GET | 200 | 401, 403 |
| /tasks/:id | PATCH | 200 | 400, 401, 403, 404 |
| /tasks/:id | DELETE | 200 | 401, 403, 404 |
| /tasks/my-tasks | GET | 200 | 401 |

## 🐛 Debugging Tips

### Check Token
```
1. Click "Environments"
2. Select "Todo API Environment"
3. Look for populated {{adminToken}} value
```

### View Request Details
```
1. Run a request
2. Click "Console" (bottom-left)
3. See full request/response details
```

### Reset Environment
```
1. Click Environments
2. Click "Todo API Environment"
3. Clear token variables
4. Re-run login requests
```

### Check Database
```sql
-- Connect to MySQL
mysql -u root -p todo_db

-- View users
SELECT * FROM users;

-- View tasks
SELECT * FROM tasks;
```

## 🔄 Full Workflow Example

```
1. Start: npm start:dev

2. Postman - Authentication
   → POST /auth/login (admin@todo.com / admin123)
   → Save token as {{adminToken}}

3. Postman - Get Current State
   → GET /users
   → GET /tasks

4. Postman - Create & Update
   → POST /tasks (create new)
   → GET /tasks?status=pending (verify)
   → PATCH /tasks/{{taskId}} (update status)
   → GET /tasks/{{taskId}} (verify update)

5. Postman - Clean Up
   → DELETE /tasks/{{taskId}}
```

## 📱 Common Test Patterns

### Test Sequence (Run in Order)
```
1. Authentication > Login with Admin
2. Users > Get All Users
3. Tasks > Create Task
4. Tasks > Get All Tasks
5. Tasks > Update Task
6. Tasks > Get My Tasks (with userToken)
7. Tasks > Delete Task
```

### Error Testing
```
1. Error Scenarios > Unauthorized - No Token (should fail)
2. Error Scenarios > Forbidden (should fail)
3. Error Scenarios > Bad Request (should fail)
```

## 🎓 Learning Resources

- **Postman Docs**: https://learning.postman.com
- **JWT Guide**: https://jwt.io
- **REST API Guide**: https://restfulapi.net
- **NestJS Docs**: https://docs.nestjs.com

## 🚨 Troubleshooting

| Problem | Solution |
|---------|----------|
| 401 Unauthorized | Run Login request first |
| 403 Forbidden | Switch to admin token for admin endpoints |
| 404 Not Found | Task/User doesn't exist; create it first |
| 400 Bad Request | Check JSON syntax and required fields |
| No response | Check if API is running (`npm start:dev`) |
| Connection refused | Verify localhost:3000 is accessible |

## 📞 Support

**API Issues**: Check backend logs in terminal
**Postman Issues**: Visit postman.com/support
**Database Issues**: Check MySQL connection settings

---

**Version**: 1.0.0 | **Updated**: April 2025
