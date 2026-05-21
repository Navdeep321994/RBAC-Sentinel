# 🛡️ RBAC Sentinel - Role-Based Access Control Platform

RBAC Sentinel is a complete, full-stack, production-grade template demonstrating a secure **Role-Based Access Control (RBAC)** model integrated with comprehensive **CRUD operations**. Built with a decoupled **Node.js/Express** backend and a premium glassmorphic **React.js/Vite** frontend, it includes token authorization, an in-memory DB seed engine, live HTTP visualizers, and E2E Chrome automation tests.

---

## ✨ Features & Architecture

### 🛡️ Security & Access Clearance Matrix
The system implements a rigid permission-to-role assignment matrix, enforcing structural guards both inside React UI views and Express API endpoints:

| Role | Access Clearances | Permissions |
| :--- | :--- | :--- |
| **Admin** | Full system administration capabilities. | `read_resource`, `create_resource`, `update_resource`, `delete_resource`, `manage_users` |
| **Editor** | Can read, create, and update resources. | `read_resource`, `create_resource`, `update_resource` |
| **Viewer** | strictly read-only access. | `read_resource` |

### 🛠️ Key Architectural Components
1. **Express API Server** (`/backend`): Secured with JWT verification (`jsonwebtoken`), custom authorization middleware, and database transaction simulation handlers.
2. **React SPA Client** (`/frontend`): A modern UI dashboard featuring glassmorphic aesthetic details, responsive CSS grids, user role management, and interactive charts.
3. **Live Auditing visualizer**: Includes a terminal console debugger at the bottom of the client dashboard showing real-time API logs, decoded JWT payloads, and middleware statuses.
4. **Safety Guards**:
   * **Self-Demotion/Self-Deletion**: Restricts active Admins from deleting or demoting their own profile details.
   * **System Sandbox Lock**: Seeds system demo profiles (`Sarah Connor`, `John Doe`, `Jane Smith`) with locked actions that cannot be deleted or mutated by anyone.
   * **Stale Session Recovery**: Detects restarts or token invalidations, automatically purges browser storage, and seamlessly routes users back to the auth panel without breaking fetch loops.

---

## 🚀 Quick Start Guide

### 📦 1. Clone & Install Dependencies
First, ensure you have **Node.js (v18+)** installed. In the workspace root directory:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### ⚙️ 2. Run Development Servers
To start the full-stack suite locally:

```bash
# Start backend API (runs on http://localhost:5000)
cd backend
npm run dev

# Start frontend dev server (runs on http://localhost:5173)
cd ../frontend
npm run dev
```

---

## 🧪 Testing Suites

RBAC Sentinel is packed with robust verification tools, letting you audit operations via CLI integration tests or Chrome browser E2E automation:

### ⚙️ Option A: Automated CLI Integration Tests (`npm test`)
Run pure RESTful CRUD API verifications (authenticating users, performing full project creation, validating Viewer block clearances, and verifying Admin deletion):
```bash
cd backend
npm test
```

### 🎬 Option B: E2E Chrome Browser Automation (`npm run test:chrome`)
Runs a fully automated **Puppeteer browser script** that launches a headless Chrome instance, navigates the Vite client, performs a mock Admin login, builds a new project via the UI modal, confirms listing output, logs out, logs in as Viewer, and verifies RBAC shields are locked:
```bash
cd backend
npm run test:chrome
```

---

## 📂 Project Repository Directory Tree
```text
.
├── backend/
│   ├── middleware/
│   │   └── auth.js            # JWT validation and checkPermission guards
│   ├── routes/
│   │   ├── auth.js            # Login, register, profile routes
│   │   ├── resources.js       # CRUD endpoints guarded by permissions
│   │   └── users.js           # Admin panel user allocations and deletes
│   ├── config.js              # Roles, Permissions, JWT secret declarations
│   ├── db.js                  # Seed data and mock DB methods
│   ├── index.js               # CORS, JSON parsing, API routing entries
│   ├── test_crud.js           # CLI CRUD automated tests
│   └── chrome_test.js         # Headless Chrome Puppeteer E2E tests
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── DashboardOverview.jsx   # Metrics, charts, roles matrices
    │   │   ├── Login.jsx               # Login & Registration deck
    │   │   ├── PermissionMatrix.jsx    # Graphical RBAC role grid
    │   │   ├── ProjectList.jsx         # CRUD Project listings & search
    │   │   ├── ProjectModal.jsx        # Project form edit/insert modal
    │   │   ├── RbacVisualizer.jsx      # Live decoded JWT and API terminal
    │   │   ├── Sidebar.jsx             # Nav menu, profile indicator
    │   │   └── UserManagement.jsx      # Admin table to assign roles and delete
    │   ├── services/
    │   │   └── api.js                  # Central fetch engine with auto-auth cleanup
    │   ├── App.jsx                     # Layout setup and Toast states
    │   └── index.css                   # Theme styles and glassmorphism styling
    └── index.html                      # Descriptive meta details
```

---

## 🛡️ License
Designed and maintained as a secure template for role-based software solutions.
