# hospital-queue-optimizer
AI-powered emergency triage and resource optimization for Indian public hospitals — now scaffolded as a cross-platform React Native app (Android + iOS) using Expo and TypeScript.

## Mobile-first architecture
- Frontend app: React Native (Expo + TypeScript)
- Backend target: FastAPI (REST APIs)
- Data target: PostgreSQL + Redis
- Roles: Patient, Nurse, Doctor, Admin

Core flow:
Patient intake -> Triage -> Priority Queue -> Resource Allocation -> Treatment -> Analytics/Audit

## Current app scaffold
The app currently includes starter screens and navigation for:
- Overview (live KPI snapshot)
- Priority Queue
- Triage Intake
- Resource Allocation
- Analytics & Audit

Mock data is used now and service wrappers are prepared in `src/services/api.ts` for FastAPI integration.

## Run locally
1. Install dependencies:
   - `npm install`
2. Start Expo:
   - `npm run start`
3. Open on device/simulator:
   - Android: press `a` in Expo terminal or run `npm run android`
   - iOS: press `i` in Expo terminal or run `npm run ios` (requires macOS)

## Suggested next implementation steps
1. Add authentication screens and JWT session handling.
2. Connect queue/triage/resources/analytics screens to FastAPI endpoints.
3. Add offline-first queue actions (local storage + sync retry).
4. Implement RBAC-driven UI visibility by role.
5. Replace mock triage with rules engine, then AI-assisted triage in later phase.
