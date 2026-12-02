# TeamProof — Smart Group Project Contribution Tracker

TeamProof is a MERN-stack web application that helps college project teams (typically 3–5 members) organize tasks, submit proof of work, and give students and faculty transparent visibility into individual contributions.

> **Important Note:** Task completion metrics are an indicator of recorded activity, not definitive proof of actual effort or quality. TeamProof pairs quantitative analytics with uploaded work artifacts (screenshots, documents) and activity history so faculty can evaluate both distribution and substance.

## Features

- **User Authentication:** Student and Faculty registration and login with JWT and bcrypt password hashing.
- **Team Creation & Invites:** Create project teams, generate shareable invite codes, and invite members by email.
- **Task Management & Progress Tracking:** Assign tasks with priorities and due dates, and track them across `Pending`, `Ongoing`, and `Completed` stages.
- **Work Submission (Cloudinary):** Attach screenshots, PDFs, or documents as proof of work on tasks via Multer + Cloudinary.
- **Contribution Analytics Dashboard (Recharts):** Visualize Assigned vs. Completed tasks, completion rates, workload balance, and status distributions per team member.
- **Activity History:** Chronological audit trail logging team creation, member joins, task assignments, status changes, and proof uploads.
- **Contribution Reports:** Viewable and exportable (CSV / JSON / Print-to-PDF) individual and team contribution reports.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Recharts, React Router, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT, Multer, Cloudinary

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local instance or MongoDB Atlas URI)
- Cloudinary account (for file/screenshot uploads)

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MONGO_URI, JWT_SECRET, and Cloudinary credentials
npm run seed   # Optional: seeds sample 4-student project team matching analytics demo
npm run dev
```

The API server runs on `http://localhost:5000` by default.

### 2. Frontend Setup

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The React app runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

## Demo Credentials (after `npm run seed`)

- **Faculty:** `faculty@college.edu` / `Password123!`
- **Student A:** `studenta@college.edu` / `Password123!`
- **Student B:** `studentb@college.edu` / `Password123!`
- **Student C:** `studentc@college.edu` / `Password123!`
- **Student D:** `studentd@college.edu` / `Password123!`
