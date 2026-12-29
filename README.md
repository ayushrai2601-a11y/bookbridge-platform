# BookBridge – Digital Public Library and Book Exchange System

BookBridge is a full-stack digital public library and community book exchange platform built with the MERN stack (**MongoDB, Express.js, React.js, Node.js**), Tailwind CSS, Framer Motion, Lucide React, and Recharts. It enables students, schools, librarians, and community members to manage book donations, borrowing, verified returns, and peer-to-peer book exchanges seamlessly.

---

## Features

- **Landing Page**: Hero search, live circulation statistics, featured & recently added books, 4-step "How It Works" guide, About Us, and functional Contact form.
- **JWT Authentication & RBAC**: Registration, login, logout, profile management with picture upload, password change, and a 2-step Forgot Password & Reset flow across **Admin**, **Librarian**, and **Member** roles.
- **User Dashboard**: KPI summary (total borrowed, active loans, pending returns, donations, exchanges), overdue warnings, due dates, recent activities, and personalized reading recommendations.
- **Digital Book Library**: Search by title/author/ISBN, filter by category and availability, sort by newest/popularity/rating/title, pagination, detailed book view, copy availability tracking, and community reviews & ratings.
- **Book Donation Module**: Submit donations with cover image upload or URL, condition tracking, and librarian/admin approval workflow that automatically adds approved books to the public catalog.
- **Book Borrowing & Return Module**: Request loans with custom durations (7–28 days), librarian approval, automatic overdue detection, member return requests, and librarian verification with `on_time` / `late` tracking.
- **Peer-to-Peer Book Exchange**: List books for swap, browse community listings, send exchange proposals, and accept/reject offers with automatic conflict resolution and notifications.
- **Admin & Librarian Control Center**: Interactive Recharts analytics (monthly trends & category breakdown), CSV report export, full catalog CRUD, circulation & overdue desk, donation queue, category management, and user role management.
- **In-App Notifications**: Real-time notification bell and full notification center for loan approvals, donation reviews, overdue alerts, and swap proposals.

---

## Technology Stack

- **Frontend**: React 18, Vite, React Router v6, Tailwind CSS, Framer Motion, Lucide React, Recharts, Axios
- **Backend**: Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Express Validator, Helmet, CORS
- **Database**: MongoDB (8 collections: `Users`, `Books`, `Donations`, `BorrowRequests`, `Returns`, `ExchangeRequests`, `Notifications`, `Categories`) with automatic **Persistent Local Demo Mode** (`backend/data/demo-db.json`) if MongoDB is not running locally.

---

## Project Structure

```text
bookbridge-platform/
├── backend/
│   ├── config/          # DB connection, persistent demo store, seeder, helpers
│   ├── controllers/     # Route business logic
│   ├── data/            # Demo JSON database file (auto-generated in demo mode)
│   ├── middleware/      # JWT auth, role checks, Multer uploads, validation, errors
│   ├── models/          # Mongoose schemas + adaptive MongoDB/Demo model wrapper
│   ├── routes/          # Express REST API routes
│   ├── tests/           # End-to-end API verification test suite
│   ├── uploads/         # Uploaded book covers & profile avatars
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components (Navbar, BookCard, Modal, etc.)
│   │   ├── context/     # AuthContext & NotificationContext
│   │   ├── hooks/       # Custom hooks (useDebounce)
│   │   ├── layouts/     # PublicLayout & Sidebar DashboardLayout
│   │   ├── pages/       # Public, Member, Librarian & Admin pages
│   │   └── services/    # Axios API client & media URL resolver
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (optional — if local MongoDB or MongoDB Atlas is unavailable, BookBridge automatically activates Persistent Local Demo Mode so every feature works out of the box)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm run dev
```
The backend server starts on `http://localhost:5000` and automatically seeds realistic sample users, books, categories, donations, loans, exchanges, and notifications on first launch.

### 2. Frontend Setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend dev server starts on `http://localhost:5173` and proxies `/api` and `/uploads` to `http://localhost:5000`.

---

## Database Configuration

Edit `backend/.env` to connect to your MongoDB instance or MongoDB Atlas cluster:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/bookbridge
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
DEMO_MODE_FALLBACK=true
GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com
ALLOWED_GOOGLE_DOMAINS=
```
- When `MONGODB_URI` is reachable, BookBridge stores all 8 collections in MongoDB via Mongoose.
- When `MONGODB_URI` is unreachable and `DEMO_MODE_FALLBACK=true`, BookBridge runs in Persistent Local Demo Mode backed by `backend/data/demo-db.json`.
- For **Real Google Sign-In**, create an OAuth 2.0 Web Client ID in Google Cloud Console with `http://localhost:5173` under Authorized JavaScript Origins and set `GOOGLE_CLIENT_ID` in `backend/.env`. All Google ID tokens are verified server-side via `google-auth-library` (`email_verified === true` required).

---

## Demo Accounts (Pre-Seeded)

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@bookbridge.org` | `Admin@123` |
| **Librarian** | `librarian@bookbridge.org` | `Librarian@123` |
| **Member** | `member@bookbridge.org` | `Member@123` |

---

## Deployment Guide

BookBridge supports both **single-service unified deployment** (Express serves the built React `frontend/dist` bundle + `/api`) and **split frontend/backend deployment**.

### Option 1: One-Click Render Blueprint (Recommended — Unified Full-Stack)
1. Push this repository (`bookbridge-platform`) to GitHub.
2. On [Render](https://render.com), choose **New → Blueprint** and select your repository. Render detects `render.yaml` automatically:
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
   - **Health Check**: `/api/health`
3. Set environment variables in Render:
   - `MONGODB_URI`: Your MongoDB Atlas connection string (or leave blank to run Persistent Demo Mode).
   - `GOOGLE_CLIENT_ID`: Your Google OAuth 2.0 Web Client ID (add your Render URL `https://<your-app>.onrender.com` to Google Cloud Console Authorized JavaScript origins).
   - `CLIENT_URL`: Your Render URL (e.g. `https://bookbridge-library.onrender.com`).

### Option 2: Split Deployment (Vercel Frontend + Render/Railway Backend)
1. **Backend**: Deploy `backend/` to Render or Railway (`node server.js`), setting `MONGODB_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, and `CLIENT_URL=https://<your-frontend>.vercel.app`.
2. **Frontend**: Import `frontend/` into [Vercel](https://vercel.com) (`frontend/vercel.json` handles React Router SPA rewrites automatically) and set `VITE_API_URL=https://<your-backend-url>`.
