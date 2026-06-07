# Hospital Queue Optimizer

AI-powered emergency triage and resource optimization for Indian public hospitals — full-stack React Native (Expo) app + FastAPI backend.

## Architecture

```
hospital-queue-optimizer/
├── src/                 # React Native frontend (Expo + TypeScript)
├── backend/             # FastAPI REST API (standalone)
├── docker-compose.yml   # Optional containerized API
└── README.md
```

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React Native, Expo, TypeScript, Zustand |
| Backend  | FastAPI, SQLAlchemy, SQLite (async) |
| Auth     | JWT + bcrypt                        |

**Roles:** Patient, Nurse, Doctor, Admin

**Core flow:** Patient intake → Triage → Priority Queue → Resource Allocation → Treatment → Analytics/Audit

---

## Quick start (full stack)

### 1. Start the backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

pip install -r requirements.txt
python run.py
```

API: **http://localhost:8000** · Docs: **http://localhost:8000/docs**

### 2. Start the mobile app

```bash
npm install
npm run start
```

- **Android emulator:** API auto-connects via `10.0.2.2:8000`
- **iOS simulator / web:** uses `localhost:8000`
- **Physical device:** set `EXPO_PUBLIC_API_URL=http://<your-pc-ip>:8000` in `.env`

### Demo accounts

| Role    | Email               | Password |
|---------|---------------------|----------|
| Patient | ravi@demo.com       | demo123  |
| Nurse   | priya@hospital.com  | demo123  |
| Doctor  | anand@hospital.com  | demo123  |
| Admin   | admin@hospital.com  | demo123  |

Quick demo buttons on the login screen use the same credentials when the backend is online.

---

## Offline / mock mode

If the backend is not running, the app falls back to local mock data automatically. Force mock-only mode:

```
EXPO_PUBLIC_USE_MOCK=true
```

---

## Backend (standalone)

See [backend/README.md](backend/README.md) for API details, configuration, and deployment.

The backend is intentionally separate — it has its own `requirements.txt`, virtualenv, and can be deployed independently of the mobile app.

---

## Docker (optional)

```bash
docker compose up --build
```

---

## Scripts

| Command           | Description              |
|-------------------|--------------------------|
| `npm run start`   | Expo dev server          |
| `npm run android` | Run on Android           |
| `npm run ios`     | Run on iOS (macOS)       |
| `npm run typecheck` | TypeScript check       |
