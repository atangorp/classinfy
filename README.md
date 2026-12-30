# CLASSINFY — Class in UNESA Five

> Smart Academic Room & Scheduling Management System for **Kampus UNESA 5 Magetan**.

Built by **Kelompok 2 (RPL)** and refactored for unified full-stack deployment on **Vercel + Neon PostgreSQL**.

## Live Links & PM Documentation

- **Project Management Dashboard (Notion)**: [CLASSINFY Project Dashboard](https://app.notion.com/p/CLASSINFY-Project-Dashboard-9e98f7ea2e3382e9b8bc015df88cdd1a)
- **Official Room Data Source**: [Rekapitulasi Penggunaan Ruang UNESA 5](https://kampusunesamagetan.unesa.ac.id/page/penggunaan-ruang-perkuliahan) (Gasal 2026/2027)
- **UI Exploration (Google Stitch)**: [Stitch Project](https://stitch.withgoogle.com/projects/5740995729953107070)

## Key Features

- **Real-Time Room Monitoring Grid**: 20 official rooms & labs at UNESA Campus 5 Magetan across 8 time slots (07:00 – 20:30 WIB), live KPI summary, status filtering, mobile card view, and clickable slot detail modal with direct booking prefill.
- **Role-Based Access Control (4 Roles)**: `Admin`, `Dosen`, `PJ` (Penanggung Jawab Mata Kuliah), and `Mahasiswa`, secured with `JWT` + `bcrypt`.
- **Conflict Detection Engine**: Overlap checking against fixed academic schedules and active reservations.
- **Priority Scoring & Preemption (4 Tiers)**: `1` Executive/Rektorat, `2` Seminar/Event, `3` Course Replacement, `4` Student Organization Meeting, plus Admin `Force Override` with immutable audit logging (`BookingLogs`).
- **Asynchronous Negotiation Workflow**: State transitions (`pending` → `needs_negotiation` → `rescheduled` / `approved` / `rejected` / `cancelled`).
- **In-App Notifications & Admin Chat**: Built-in message threads and notification polling.

## Tech Stack

- **Frontend**: Vue.js 3, Vite 8, Tailwind CSS v4, Pinia, Vue Router, Axios
- **Backend**: Node.js, Express 5, Sequelize ORM
- **Database**: PostgreSQL (Neon Serverless Postgres via Vercel Marketplace)
- **Auth & Security**: JWT, bcrypt, RBAC middleware, parameterized queries

## Demo Accounts (Seeded)

All seeded demo accounts use password `password123` (override via `DEMO_USER_PASSWORD` when running the seed script):

| Role | Email |
| :--- | :--- |
| Admin | `admin@classinfy.ac.id` |
| Dosen | `dosen@classinfy.ac.id` |
| PJ Mata Kuliah | `pj@classinfy.ac.id` |
| Mahasiswa | `mahasiswa@classinfy.ac.id` |

## Local Setup

```bash
# 1. Install backend & frontend dependencies
npm install
npm --prefix frontend install

# 2. Configure environment variables
cp .env.example .env
# Fill DATABASE_URL (Neon/PostgreSQL) and JWT_SECRET

# 3. Sync schema & seed official UNESA 5 Gasal 2026/2027 dataset
npm run seed

# 4. Run backend (port 3000) and frontend (Vite dev server)
npm run dev
npm --prefix frontend run dev
```

## Unified Vercel Deployment

This repository deploys both the **Vue SPA (`frontend/dist`)** and **Express Serverless API (`/api/*`)** under a single Vercel project using [vercel.json](vercel.json):

1. Connect **Neon Postgres** via **Vercel Marketplace** (sets `DATABASE_URL` / `POSTGRES_URL` automatically).
2. Set `JWT_SECRET` (and optionally `CRON_SECRET`) in Vercel Project Environment Variables.
3. Run `npm run seed` against your Neon `DATABASE_URL` once to sync tables and seed the 20 UNESA 5 rooms, 16 prodis, 183 courses, 77 classes, 651 schedules, and demo accounts.
4. Deploy to Vercel — frontend calls `/api/*` on the same origin with zero CORS configuration.

## Delivery Metrics (from Notion PM Dashboard)

- **Methodology**: Agile Scrum (Feb – May 2026)
- **Sprints**: 5 / 5 completed (100%)
- **Tasks**: 89 / 90 completed (98.9%)
- **Meeting Logs**: 25 documented sessions

## Team (Kelompok 2)

- **Fathan Orvala** (`25051204271`) — Project Manager & Scrum Master · [@atangorp](https://github.com/atangorp)
- **Nakula Syafa Saputra** (`25051204374`) — Programmer · [@Nklasyfa](https://github.com/Nklasyfa)
- **Nabila Pasha Hamidah** (`25051204318`) — System Analyst · [@NabilaPasha16](https://github.com/NabilaPasha16)
- **Aurora Ilmannafia** (`25051204276`) — UI/UX Designer · [@auroranafia](https://github.com/auroranafia)
- **Faiz Ramadhani** (`25051204372`) — Quality Assurance · [@faizramadhani01](https://github.com/faizramadhani01)

## License

ISC
