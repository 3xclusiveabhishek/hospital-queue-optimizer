# Hospital Queue Optimizer — Backend API

Standalone FastAPI backend for the Hospital Smart Queue mobile app.

## Stack

- **FastAPI** — REST API
- **SQLAlchemy** + **SQLite** (async) — persistence (swap to PostgreSQL via `DATABASE_URL`)
- **JWT** + **bcrypt** — authentication

## Quick start

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

pip install -r requirements.txt
python run.py
```

API runs at **http://localhost:8000**. Interactive docs: **http://localhost:8000/docs**

## Demo accounts

| Role    | Email               | Password |
|---------|---------------------|----------|
| Patient | ravi@demo.com       | demo123  |
| Nurse   | priya@hospital.com  | demo123  |
| Doctor  | anand@hospital.com  | demo123  |
| Admin   | admin@hospital.com  | demo123  |

## API endpoints

| Group     | Endpoints |
|-----------|-----------|
| Auth      | `POST /auth/login`, `POST /auth/register`, `POST /auth/refresh`, `GET /auth/me` |
| Queue     | `GET/POST /queue`, `GET/PUT /queue/{id}` |
| Triage    | `POST /triage` |
| Resources | `GET /resources/*`, `POST /resources/assign-doctor`, `POST /resources/assign-bed` |
| Analytics | `GET /analytics/summary`, `/audit`, `/hourly-load` |
| Hospitals | `GET /hospitals`, `GET/POST /hospitals/reviews` |

All endpoints except `/auth/login`, `/auth/register`, `/health` require `Authorization: Bearer <token>`.

## Configuration

Copy `.env.example` to `.env`:

```
DATABASE_URL=sqlite+aiosqlite:///./hqos.db
JWT_SECRET=your-secret
SEED_ON_STARTUP=true
```

Delete `hqos.db` to reset and re-seed mock data.
