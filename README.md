# 📝 Todo Task Management API

A production-ready **NestJS + TypeScript** REST API for managing todo tasks with JWT authentication and role-based access control (RBAC).

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | NestJS 10 |
| Language | TypeScript 5 |
| Database | MySQL 8 |
| ORM | TypeORM 0.3 |
| Auth | JWT + Passport |
| Password | bcrypt |
| Validation | class-validator |

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your MySQL credentials and JWT secret
```

### 3. Set Up the Database

```bash
# Option A: Run the SQL schema file
mysql -u root -p < schema.sql

# Option B: Let TypeORM auto-sync (development only)
# Set synchronize: true in database.config.ts — it's the default for non-production
```

### 4. Start the Server

```bash
# Development (hot-reload)
npm run start:dev

# Production build
npm run build
npm run start:prod
```

Server runs at: `http://localhost:3000/api/v1`

---

## 🔑 Authentication

All endpoints require a Bearer token except:
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`

Include the token in every request:
```
Authorization: Bearer <your_jwt_token>
```

---

## 📡 API Reference

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | ❌ Public | Register a new user |
| POST | `/api/v1/auth/login` | ❌ Public | Login and receive JWT |

#### Register
```json
POST /api/v1/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "USER"       // optional, defaults to "USER"
}
```

#### Login
```json
POST /api/v1/auth/login
{
  "email": "john@example.com",
  "password": "secret123"
}
```

---

### Users (Admin only)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/users` | 🔐 ADMIN | List all users |
| GET | `/api/v1/users/:id` | 🔐 ADMIN | Get a user by ID |

Query params: `?page=1&limit=10`

---

### Tasks — Admin

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/tasks` | 🔐 ADMIN | Create a task |
| GET | `/api/v1/tasks` | 🔐 ADMIN | Get all tasks |
| PATCH | `/api/v1/tasks/:id` | 🔐 ADMIN | Update task details |
| DELETE | `/api/v1/tasks/:id` | 🔐 ADMIN | Delete a task |

#### Create Task
```json
POST /api/v1/tasks
{
  "title": "Fix login bug",
  "description": "The login endpoint returns 500 on invalid input",
  "assignedUserId": "uuid-of-user"   // optional
}
```

#### Update Task (Admin)
```json
PATCH /api/v1/tasks/:id
{
  "title": "Updated title",
  "status": "in_progress",
  "assignedUserId": "another-user-uuid"
}
```

---

### Tasks — User

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/tasks/my-tasks` | 🔐 USER | Get my assigned tasks |
| PATCH | `/api/v1/tasks/:id/status` | 🔐 USER | Update my task status |

Query params: `?status=pending&page=1&limit=10`

#### Update Status (User — flow enforced)
```json
PATCH /api/v1/tasks/:id/status
{
  "status": "in_progress"
}
```

**Allowed transitions:**
```
pending → in_progress
in_progress → on_hold | completed
on_hold → in_progress
completed → (terminal, no further transitions)
```

---

## 🏗 Project Structure

```
src/
├── main.ts                          # Bootstrap & global config
├── app.module.ts                    # Root module
│
├── config/
│   └── database.config.ts           # TypeORM configuration
│
├── auth/
│   ├── dto/auth.dto.ts              # RegisterDto, LoginDto
│   ├── strategies/jwt.strategy.ts   # Passport JWT strategy
│   ├── auth.service.ts
│   ├── auth.controller.ts
│   └── auth.module.ts
│
├── users/
│   ├── entities/user.entity.ts      # User TypeORM entity
│   ├── dto/user.dto.ts
│   ├── users.service.ts
│   ├── users.controller.ts
│   └── users.module.ts
│
├── tasks/
│   ├── entities/task.entity.ts      # Task TypeORM entity
│   ├── dto/task.dto.ts
│   ├── tasks.service.ts
│   ├── tasks.controller.ts
│   └── tasks.module.ts
│
└── common/
    ├── enums/
    │   ├── role.enum.ts             # ADMIN | USER
    │   └── task-status.enum.ts      # pending | in_progress | on_hold | completed
    ├── decorators/
    │   ├── roles.decorator.ts       # @Roles(Role.ADMIN)
    │   ├── current-user.decorator.ts # @CurrentUser()
    │   └── public.decorator.ts      # @Public()
    ├── guards/
    │   ├── jwt-auth.guard.ts        # Global JWT guard
    │   └── roles.guard.ts           # Global RBAC guard
    ├── filters/
    │   └── global-exception.filter.ts
    └── interceptors/
        └── logging.interceptor.ts
```

---

## 🌍 Environment Variables

```env
APP_PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_NAME=todo_db

JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d

BCRYPT_SALT_ROUNDS=10
```

---

## 🧪 Example cURL Requests

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"pass123"}'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"pass123"}'

# Create task (Admin)
curl -X POST http://localhost:3000/api/v1/tasks \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Fix bug","assignedUserId":"<USER_UUID>"}'

# Get my tasks (User)
curl http://localhost:3000/api/v1/tasks/my-tasks?status=pending \
  -H "Authorization: Bearer <TOKEN>"

# Update task status (User)
curl -X PATCH http://localhost:3000/api/v1/tasks/<TASK_ID>/status \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'
```

---

## 🔒 Security Notes

- Passwords are hashed with bcrypt (configurable salt rounds)
- JWT tokens expire after `JWT_EXPIRES_IN` (default 7 days)
- `synchronize: true` is disabled in production — use migrations
- Global validation strips unknown request properties (`whitelist: true`)
- Password field is excluded from all responses via `@Exclude()`
