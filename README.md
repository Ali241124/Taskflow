# TaskFlow - Team Task Management Platform

TaskFlow is a modern full-stack web application designed for teams to plan projects, collaborate on tasks, assign responsibilities, track deadlines, and monitor completion progress.

---

## Technical Stack
- **Frontend:** React + Vite + Tailwind CSS (v4) + Axios + React Hot Toast
- **Backend:** Node.js + Express + Passport.js + session store
- **Database:** Supabase PostgreSQL

---

## Directory Layout
- `/frontend`: React application compiled with Vite and styled with Tailwind.
- `/backend`: Node.js API server using Session-based authentication.
- `/schema.sql`: Database initialization script for tables creation.

---

## Local Setup Instructions

### Prerequisite
1. Install **Node.js** (v18 or higher recommended).
2. Set up a **Supabase PostgreSQL database** (free cloud instance) or another PostgreSQL instance.

### Database Setup
1. Log in to your **Supabase Dashboard**.
2. Go to the **SQL Editor** of your project.
3. Open and copy the contents of the `schema.sql` file located in the root of this project.
4. Execute the SQL queries to create the `users`, `teams`, `team_members`, `tasks`, and `session` tables.

### Environment Configuration
1. Go to the `/backend` folder.
2. Copy `.env.example` to a new file named `.env`.
3. Update the connection variables:
   - `DATABASE_URL`: Set to your Supabase Transaction Pooler connection string. (Make sure it includes `sslmode=require` query param if needed).
   - `SESSION_SECRET`: Set to any long random security string for passport cookie encryption.
   - `FRONTEND_URL`: Set to the local frontend address (`http://localhost:5173`).

---

## Launching the Platform

You can run individual parts or use root-level convenience scripts.

### 1. Direct Script Commands (PowerShell)
From the repository root:
- **Run Frontend Client:**
  ```powershell
  npm run dev:frontend
  ```
- **Run Backend Api Server:**
  ```powershell
  npm run dev:backend
  ```

### 2. Manual Commands
- **Frontend Dev:**
  ```powershell
  cd frontend; npm run dev
  ```
- **Backend Dev:**
  ```powershell
  cd backend; npm run dev
  ```

---

## Features Implemented
1. **Landing Page:** Interactive glassmorphism feature intro screen.
2. **Login / Register Page:** User accounts creation with passport sessions.
3. **Workspace Dashboard:** High-level overview of team metrics, recent tasks, timelines, and overdue alerts.
4. **Teams Management:** Create functional groups, add/remove members, and track group sizes.
5. **Team Details View:** View team member details, assign team-specific tasks, and add members by email.
6. **Task Board:** Visual task card deck showing deadlines, assignee tags, and status levels.
7. **Task Form (Modal):** Modal window supporting task titles, descriptions, due dates, team scopes, and assignee dropdowns.
8. **User Profile Panel:** Update names, details, and change security credentials.
9. **Search & Filter Boards:** Search bar matching text filters (by assignee, status, team).
10. **Due-Date Warnings:** Overdue and Due Today indicator badges dynamically highlighted in red/orange.
11. **Email Invitation Stub:** Form element allowing sending invitation links (console.logged for developer validation).
