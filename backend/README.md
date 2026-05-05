# TaskFlow Backend — Team Task Manager API

Node.js · Express.js · MongoDB · JWT · Role-Based Access Control

---

## Tech Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh) |
| Validation | express-validator |
| Security | Helmet, CORS, bcrypt, rate-limit |

---

## Project Structure

```
taskflow-backend/
├── server.js
├── controllers/
│   ├── auth.controller.js       register, login, refresh, me, change-password
│   ├── project.controller.js    CRUD + members + stats
│   ├── task.controller.js       CRUD + comments + dashboard
│   └── team.controller.js       user list, role change, deactivate
├── models/
│   ├── User.model.js            name, email, password (hashed), role
│   ├── Project.model.js         name, members[], color, status
│   └── Task.model.js            title, status, priority, due, comments[], statusHistory[]
├── routes/
│   ├── auth.routes.js
│   ├── project.routes.js
│   ├── task.routes.js
│   └── team.routes.js
├── middleware/
│   ├── auth.middleware.js       protect, restrictTo, requireProjectMember, requireProjectLead
│   ├── error.middleware.js      global error handler + asyncHandler
│   └── validate.middleware.js   express-validator runner
└── utils/
    └── seed.js                  populate DB with demo data
```

---

## Setup

```bash
npm install
cp .env.example .env      # fill MONGO_URI + JWT secrets
npm run seed              # optional: load demo data
npm run dev               # dev with hot reload
```

---

## Role System

| Action | Member | Project Lead | Admin |
|--------|--------|-------------|-------|
| View own tasks | ✅ | ✅ | ✅ |
| Update task status | ✅ | ✅ | ✅ |
| Create tasks | ❌ | ✅ | ✅ |
| Create projects | ❌ | ❌ | ✅ |
| Manage project members | ❌ | ✅ | ✅ |
| Delete projects | ❌ | ❌ | ✅ |
| View all team members | ❌ | ❌ | ✅ |
| Change user roles | ❌ | ❌ | ✅ |
| Deactivate users | ❌ | ❌ | ✅ |

---

## API Reference

### Auth `POST /api/auth/`

```
POST  /register       { name, email, password, role? }
POST  /login          { email, password }
POST  /refresh        { refreshToken }
GET   /me             [JWT]
PATCH /change-password [JWT] { currentPassword, newPassword }
```

### Projects `[JWT] /api/projects/`

```
GET    /                List (admin=all, member=own)
POST   /                Create [admin]
GET    /:id             Detail + tasks
PATCH  /:id             Update [lead/admin]
DELETE /:id             Delete + cascade tasks [admin]
GET    /:id/stats        Status counts
POST   /:id/members     Add member [lead/admin]
DELETE /:id/members/:uid Remove member [lead/admin]
```

### Tasks `[JWT] /api/tasks/`

```
GET    /dashboard       My stats + overdue
GET    /                List — query: project, status, priority, assignee, overdue, page, limit
POST   /                Create [admin]
GET    /:id             Detail
PATCH  /:id             Update status/fields + logs history
DELETE /:id             Delete [creator/admin]
POST   /:id/comments    Add comment
```

### Team `[JWT, admin] /api/team/`

```
GET    /                All users with task stats
PATCH  /:id/role        Change role
DELETE /:id             Deactivate user
```

---

## Example Requests

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@co.com","password":"secret123","role":"admin"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -d '{"email":"admin@taskflow.io","password":"demo1234"}'

# Create task
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Write API docs","project":"<id>","priority":"high","dueDate":"2026-06-01"}'

# Get overdue tasks
curl "http://localhost:5000/api/tasks?overdue=true" \
  -H "Authorization: Bearer <token>"

# Get dashboard stats
curl http://localhost:5000/api/tasks/dashboard \
  -H "Authorization: Bearer <token>"
```

---

## Key Design Decisions

- **Dual-layer RBAC**: global role (admin/member) + project-level role (lead/member)
- **Status history** logged on every task update — full audit trail
- **Member access filter**: non-admins only query tasks within their own projects
- **Cascade delete**: deleting a project wipes all its tasks atomically
- **Overdue virtual** computed at query time, not stored — always accurate
- **asyncHandler** wrapper eliminates try/catch boilerplate in every controller
