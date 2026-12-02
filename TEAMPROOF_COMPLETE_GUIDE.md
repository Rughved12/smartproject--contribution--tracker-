# TeamProof — Smart Group Project Contribution Tracker
**Complete Project Documentation, Architecture & Faculty Presentation Guide**

---

## 1. Problem Statement
In college group projects, teams typically consist of **3–5 students**. Common challenges include:
- A few students end up doing most of the work.
- Some members contribute very little without visibility.
- Task allocation is unorganized (handled over informal chat).
- Faculty struggle to identify individual contributions during evaluation and viva.

## 2. Solution Overview
**TeamProof** is a full-stack MERN web application that helps student teams organize project deliverables, attach proof of work, and give both teams and faculty transparent visibility into individual contributions.

> **Important Academic Integrity Notice:**  
> *Task completion is only an indicator of activity, not definitive proof of actual effort or quality.*  
> TeamProof pairs quantitative charts with uploaded work artifacts (screenshots, PDFs, documents, PR links) and an immutable activity log so faculty can evaluate both distribution and quality.

---

## 3. Core Features

| Feature | Implementation in TeamProof |
|---|---|
| **User Authentication** | Student & Faculty registration/login using JWT Bearer tokens and `bcryptjs` password hashing. |
| **Team Creation & Invites** | Create teams with course codes and auto-generated invite codes (`TP-XXXXXX`), join by code, or invite members by email. |
| **Task Management** | Assign tasks to specific team members with descriptions, priorities (`low`, `medium`, `high`), and due dates. |
| **Progress Tracking** | Track and filter tasks across `pending`, `ongoing`, and `completed` stages. |
| **Work Submission** | Upload up to 5 proof files per submission (PNG, JPG, PDF, DOCX, PPTX, TXT, ZIP) plus summary notes and external links via Multer + Cloudinary (with automatic local `/uploads` fallback). |
| **Contribution Dashboard** | Interactive Recharts visualizations showing Assigned vs. Completed tasks, task pipeline, overall status share, completion timeline, and spread metrics. |
| **Activity History** | Chronological audit log recording team creation, joins, task assignments, status transitions, and work submissions. |
| **Reports** | Filterable individual/team contribution reports viewable in-app and exportable as **CSV**, **JSON**, or **Print / PDF**. |

---

## 4. Technology Stack

- **Frontend:** React.js 18 (Vite), Tailwind CSS, Recharts, React Router v6, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Multer
- **Database:** MongoDB with Mongoose ODM
- **File Storage:** Cloudinary (with local `/uploads` fallback when Cloudinary credentials are not set)

---

## 5. System Architecture & Data Models

### MongoDB Collections (`server/src/models/`)
1. **`User`** (`User.js`): `name`, `email`, `passwordHash`, `role` (`student` | `faculty`), `department`, `rollNumber`, `avatarColor`.
2. **`Team`** (`Team.js`): `name`, `projectTitle`, `courseCode`, `description`, `inviteCode`, `createdBy`, `members` (`user`, `teamRole`: `lead` | `member` | `faculty`), `pendingInvites`.
3. **`Task`** (`Task.js`): `team`, `title`, `description`, `assignedTo`, `createdBy`, `status` (`pending` | `ongoing` | `completed`), `priority`, `dueDate`, `startedAt`, `completedAt`, `completedBy`, `submissions` (notes, `externalUrl`, `files[]`).
4. **`ActivityLog`** (`ActivityLog.js`): `team`, `actor`, `action`, `task`, `summary`, `metadata`, `createdAt`.

### REST API Endpoints (`server/src/routes/`)
- **Auth (`/api/auth`)**
  - `POST /api/auth/register` — Register student or faculty account
  - `POST /api/auth/login` — Authenticate and receive JWT
  - `GET /api/auth/me` — Fetch current authenticated user
- **Teams (`/api/teams`)**
  - `GET /api/teams` — List user's teams (faculty can pass `?scope=all`)
  - `POST /api/teams` — Create a new team with unique invite code
  - `POST /api/teams/join` — Join team via invite code
  - `GET /api/teams/:teamId` — Get team details & roster
  - `POST /api/teams/:teamId/invite` — Invite or add member by email
- **Tasks (`/api/tasks`)**
  - `GET /api/tasks/team/:teamId` — List & filter team tasks
  - `POST /api/tasks/team/:teamId` — Create and assign a task
  - `PATCH /api/tasks/:taskId` — Update task details or status
  - `POST /api/tasks/:taskId/submissions` — Upload proof files/notes/links (`multipart/form-data`)
  - `DELETE /api/tasks/:taskId` — Delete task
- **Analytics & Activity (`/api/analytics`)**
  - `GET /api/analytics/team/:teamId` — Per-member metrics, status distribution, timeline, spread, and disclaimer
  - `GET /api/analytics/team/:teamId/activity` — Filterable chronological activity feed
- **Reports (`/api/reports`)**
  - `GET /api/reports/team/:teamId` — Detailed JSON report per team and student
  - `GET /api/reports/team/:teamId/csv` — Downloadable CSV report

---

## 6. 5-Minute Faculty Live Demo Script

**Open the Web App:** `http://localhost:5173`  
*(Note: `http://localhost:5000` is the backend API server; `http://localhost:5000/api/health` checks API health.)*

### Demo Credentials (Seeded Team Code: `TP-DEMO04`)
- **Faculty Advisor:** `faculty@college.edu` / `Password123!`
- **Student A (5/5 completed):** `studenta@college.edu` / `Password123!`
- **Student B (4/5 completed):** `studentb@college.edu` / `Password123!`
- **Student C (2/5 completed):** `studentc@college.edu` / `Password123!`
- **Student D (1/5 completed):** `studentd@college.edu` / `Password123!`

### Presentation Flow
1. **30-Second Pitch:** Explain the 3–5 student free-rider problem and how TeamProof replaces informal task tracking with accountable proof-of-work and faculty visibility.
2. **Login & Teams (`/login` → `/teams`):** Log in as Faculty Advisor or Student A. Show `Capstone Group 4 (CS402)` and its invite code `TP-DEMO04`.
3. **Tasks & Work Proofs (`/teams/:teamId`):** Filter by status/member, show **Assign Task**, and click **Submit Proof** to demonstrate file/screenshot upload and reference links.
4. **Contribution Analytics (`/teams/:teamId/analytics`):** Show the Recharts grouped bar chart (`Student A: 5/5`, `Student B: 5/4`, `Student C: 5/2`, `Student D: 5/1`), stacked pipeline chart, donut chart, and completion timeline. Highlight the **Evaluation Notice** banner.
5. **Activity History (`/teams/:teamId/activity`):** Show the timestamped audit trail of every action.
6. **Contribution Reports (`/teams/:teamId/reports`):** Filter by individual student and demonstrate **Export CSV**, **Export JSON**, and **Print / Save PDF**.

---

## 7. Faculty & Viva Q&A

**Q1: What if a student creates many trivial tasks to inflate their completion count?**  
TeamProof explicitly states that task completion only indicates activity, not quality or effort. Every task logs its creator, timestamps, and actual uploaded proofs (screenshots, documents, PR links) so faculty can inspect the substance behind the numbers.

**Q2: Can students alter past records?**  
All task creations, status changes, and proof submissions automatically append timestamped entries to `ActivityLog`, providing a transparent audit trail over the entire project lifecycle.

**Q3: How are uploaded files handled if Cloudinary keys are not configured?**  
The upload service checks for Cloudinary credentials in `server/.env`. When configured, files upload to Cloudinary; in local development without keys, it automatically falls back to `server/uploads/`.

**Q4: How is TeamProof different from Trello or Jira?**  
Trello and Jira focus on industry sprint workflows rather than academic evaluation. TeamProof is purpose-built for 3–5 member college teams with faculty visibility, individual contribution comparison charts, proof-of-work attachments, and exportable grading reports.

---

## 8. Running Locally

```powershell
# 1. Backend
cd server
Copy-Item .env.example .env
npm install
npm run seed
npm run dev        # Runs on http://localhost:5000

# 2. Frontend (new terminal)
cd client
Copy-Item .env.example .env
npm install
npm run dev        # Runs on http://localhost:5173
```
