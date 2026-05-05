# TaskFlow — Full-Stack Task & Project Manager

A complete web app for managing projects, assigning tasks, and tracking team progress with role-based access control (Admin / Member).

---

## Tech Stack

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication (access + refresh tokens)
- bcryptjs, helmet, express-rate-limit, express-validator

**Frontend**
- React 18 + React Router v6
- Axios (with auto token refresh interceptor)
- react-hot-toast, lucide-react, date-fns

---

## Features

- ✅ Signup / Login with JWT (access + refresh tokens)
- ✅ Role-based access: **Admin** (full control) / **Member** (restricted)
- ✅ Projects — create, edit, delete, color-coded, with deadlines
- ✅ Tasks — create, assign, track status (To Do → In Progress → In Review → Done)
- ✅ Kanban board + List view per project
- ✅ Task comments with author + timestamp
- ✅ Status history / audit trail per task
- ✅ Priority levels: Low / Medium / High / Urgent
- ✅ Overdue detection with visual indicators
- ✅ Dashboard with personal stats and recent activity
- ✅ Team management page (Admin only) — role change, deactivate users
- ✅ Profile page with password change

---

## Quick Start (Local Development)

### 1. Clone & install

```bash
# Install root dev dependencies (concurrently)
npm install

# Install backend + frontend dependencies
npm run install:all
```

### 2. Configure backend environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
MONGO_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your_super_long_random_secret_here
JWT_REFRESH_SECRET=another_super_long_random_secret
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

Generate secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Seed demo data (optional)

```bash
npm run seed
```

Demo accounts after seeding:
| Email | Password | Role |
|-------|----------|------|
| admin@taskflow.io | demo1234 | Admin |
| arjun@taskflow.io | demo1234 | Member |
| kavya@taskflow.io | demo1234 | Member |
| rahul@taskflow.io | demo1234 | Member |

### 4. Run development servers

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

---

## Production Build & Deploy

### Build and run as single server

```bash
# 1. Build React frontend
npm run build

# 2. Start production server (serves both API + frontend)
npm start
```

The backend serves the React build at `/` and all API routes at `/api/*`.

Set `NODE_ENV=production` in your environment.

---

## Deploy to Render (free tier)

1. Push this repo to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set the build command: `npm run install:all && npm run build`
4. Set the start command: `npm start`
5. Add environment variables:
   - `MONGO_URI` — your MongoDB Atlas connection string
   - `JWT_SECRET` — long random string
   - `JWT_REFRESH_SECRET` — another long random string
   - `NODE_ENV` — `production`
   - `PORT` — `10000` (Render's default)

---

## Deploy to Railway

1. Connect your GitHub repo
2. Add a **MongoDB** plugin or use Atlas
3. Set env vars (same as above)
4. Railway auto-detects the start command from `package.json`

---

## API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/refresh` | Public | Refresh access token |
| GET | `/api/auth/me` | Auth | Get current user |
| PATCH | `/api/auth/change-password` | Auth | Change password |

### Projects
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/projects` | Auth | List projects |
| POST | `/api/projects` | Admin | Create project |
| GET | `/api/projects/:id` | Member | Get project + tasks |
| PATCH | `/api/projects/:id` | Admin/Lead | Update project |
| DELETE | `/api/projects/:id` | Admin | Delete project + tasks |
| GET | `/api/projects/:id/stats` | Member | Task status counts |
| POST | `/api/projects/:id/members` | Admin | Add member |
| DELETE | `/api/projects/:id/members/:uid` | Admin | Remove member |

### Tasks
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/tasks` | Auth | List tasks (with filters) |
| POST | `/api/tasks` | Admin | Create task |
| GET | `/api/tasks/dashboard` | Auth | Personal dashboard stats |
| GET | `/api/tasks/:id` | Member | Get task detail |
| PATCH | `/api/tasks/:id` | Auth | Update task |
| DELETE | `/api/tasks/:id` | Admin/Creator | Delete task |
| POST | `/api/tasks/:id/comments` | Member | Add comment |

### Team
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/team` | Admin | List all users |
| PATCH | `/api/team/:id/role` | Admin | Change user role |
| DELETE | `/api/team/:id` | Admin | Deactivate user |

---

## Project Structure

```
taskflow/
├── package.json              ← Root scripts (dev, build, start)
├── backend/
│   ├── server.js             ← Express app entry point
│   ├── .env.example          ← Environment template
│   ├── controllers/          ← Route handlers
│   │   ├── auth.controller.js
│   │   ├── project.controller.js
│   │   ├── task.controller.js
│   │   └── team.controller.js
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Project.model.js
│   │   └── Task.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── project.routes.js
│   │   ├── task.routes.js
│   │   └── team.routes.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── validate.middleware.js
│   └── utils/
│       └── seed.js
└── frontend/
    ├── .env                  ← REACT_APP_API_URL
    ├── public/
    └── src/
        ├── api/index.js      ← Axios + all API calls
        ├── context/AuthContext.js
        ├── components/
        │   ├── Layout.js     ← Sidebar navigation
        │   ├── StatusBadge.js
        │   ├── PriorityBadge.js
        │   ├── ProjectModal.js
        │   └── TaskModal.js
        └── pages/
            ├── LoginPage.js
            ├── RegisterPage.js
            ├── DashboardPage.js
            ├── ProjectsPage.js
            ├── ProjectDetailPage.js (kanban + list view)
            ├── TasksPage.js
            ├── TaskDetailPage.js
            ├── TeamPage.js
            └── ProfilePage.js
```
