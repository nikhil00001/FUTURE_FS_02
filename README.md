# Mini CRM — Client Lead Management System

A full-stack mini CRM that captures leads from a public contact form, then lets an admin manage them through a secure dashboard — update status, add follow-up notes, search, filter, and track conversion metrics.

Built for the **Future Interns Full Stack Web Development Task 2 (2026)**.

---

## Features

| Feature | Details |
|---|---|
| **Lead capture** | Public `/contact` page submits to `POST /api/leads` |
| **Admin dashboard** | Secure login, view all leads in a sortable table |
| **Status management** | Move leads: **New → Contacted → Converted** |
| **Follow-up notes** | Add timestamped notes per lead from the detail drawer |
| **Search & filter** | Real-time search by name/email; filter by status |
| **Pagination** | 20 leads per page, configurable |
| **Analytics strip** | Total leads, counts per status, conversion rate |
| **Manual lead entry** | Admin can add leads directly from the dashboard |
| **Secure auth** | JWT tokens, bcrypt password hashing |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 · React Router 6 · Vite · Axios |
| Backend | Node.js · Express 4 |
| Database | MongoDB · Mongoose |
| Auth | JSON Web Tokens · bcryptjs |

---

## Project Structure

```
mini-crm/
├── backend/
│   ├── server.js               # Entry point
│   ├── .env.example            # Copy to .env and configure
│   └── src/
│       ├── app.js              # Express app (routes, middleware)
│       ├── config/db.js        # MongoDB connection
│       ├── models/
│       │   ├── Lead.js         # Lead schema (name, email, status, notes…)
│       │   └── Admin.js        # Admin account schema
│       ├── controllers/
│       │   ├── authController.js   # login, /me
│       │   └── leadController.js   # CRUD + stats + notes
│       ├── middleware/
│       │   ├── auth.js         # JWT guard for admin routes
│       │   └── errorHandler.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── leadRoutes.js
│       └── utils/
│           ├── seedAdmin.js    # Create first admin account
│           └── seedLeads.js    # Insert sample leads for demo
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx            # React entry
        ├── App.jsx             # Router
        ├── api/client.js       # Axios instance with auth interceptor
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   ├── Rail.jsx        # Left nav / filter sidebar
        │   ├── StatsStrip.jsx  # 4-card metrics row
        │   ├── StatusStamp.jsx # Coloured status badge
        │   ├── LeadDrawer.jsx  # Slide-in detail panel
        │   └── AddLeadModal.jsx
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── DashboardPage.jsx
        │   └── ContactPage.jsx # Public-facing contact form
        └── styles/
            ├── index.css       # Design tokens, reset, shared utilities
            ├── dashboard.css   # Rail, table, drawer
            ├── auth.css        # Login page
            └── contact.css     # Public contact form
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB 6+ (local install or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)

---

### 1 — Clone and set up the backend

```bash
git clone <your-repo-url>
cd mini-crm/backend

cp .env.example .env
# Open .env and set:
#   MONGO_URI  — your MongoDB connection string
#   JWT_SECRET — any long random string
#   ADMIN_*    — the email and password for your admin account

npm install
```

### 2 — Create your admin account

```bash
npm run seed:admin
# Output: Admin ready -> admin@minicrm.com
```

*(Optional)* Seed sample leads for demo purposes:
```bash
npm run seed:leads
```

### 3 — Start the backend

```bash
npm run dev        # development (nodemon, auto-restart)
# or
npm start          # production
```

API is now running at **http://localhost:5000**

---

### 4 — Set up and start the frontend

```bash
cd ../frontend

cp .env.example .env
# VITE_API_URL=http://localhost:5000/api  (already set by default)

npm install
npm run dev
```

Frontend is now running at **http://localhost:5173**

---

## Usage

| URL | Who | What |
|---|---|---|
| `http://localhost:5173/contact` | Public / website visitors | Submit a contact form → creates a lead |
| `http://localhost:5173/login` | Admin | Sign in with the credentials you seeded |
| `http://localhost:5173/` | Admin | Lead dispatch board |

### Admin workflow

1. Open the dashboard — new leads appear in the table
2. Click any row to open the **detail drawer**
3. Change the **status** (New → Contacted → Converted) with one click
4. Add **follow-up notes** to track what happened
5. Use **search** or the left rail filters to find specific leads
6. Watch the **stats strip** update as you work leads through the pipeline

---

## API Reference

### Auth

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/api/auth/login` | — | `{ email, password }` | Returns JWT token |
| GET | `/api/auth/me` | Bearer | — | Returns current admin |

### Leads

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/leads` | — | Create lead (public contact form) |
| GET | `/api/leads` | Bearer | List leads (search, filter, sort, paginate) |
| GET | `/api/leads/stats` | Bearer | Summary counts + conversion rate |
| GET | `/api/leads/:id` | Bearer | Get single lead |
| PATCH | `/api/leads/:id` | Bearer | Update status |
| POST | `/api/leads/:id/notes` | Bearer | Add follow-up note |
| DELETE | `/api/leads/:id` | Bearer | Delete lead |

#### Query parameters for `GET /api/leads`

| Param | Values | Default |
|---|---|---|
| `status` | `new` \| `contacted` \| `converted` | all |
| `search` | any string | — |
| `sort` | `newest` \| `oldest` \| `name` | `newest` |
| `page` | number | `1` |
| `limit` | number (max 100) | `20` |

---

## Deployment tips

**Backend (e.g. Render / Railway)**
- Set the same environment variables from `.env.example` in your hosting dashboard
- Use a MongoDB Atlas connection string for `MONGO_URI`
- Set `NODE_ENV=production`

**Frontend (e.g. Vercel / Netlify)**
- Set `VITE_API_URL` to your deployed backend URL (e.g. `https://mini-crm-api.onrender.com/api`)
- Run `npm run build` — the `dist/` folder is the deployable artifact

---

## License

MIT — build on it freely.
