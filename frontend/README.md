# ReliefLink — Frontend (React + Vite)

Multi-role web console for the ReliefLink Spring Boot backend (`http://localhost:8080`).

## Quick Start

```powershell
cd frontend
npm install
npm run dev
```

Opens at **http://localhost:5173** (already allowed in backend `CORS_ALLOWED_ORIGINS`).

To point at another backend URL, copy `.env.example` to `.env` and set `VITE_API_BASE_URL`.

## Production Build

```powershell
npm run build
npm run preview
```

## Included Workspaces

- **Public:** Aggregated privacy-safe needs summary (`/`), community aid request form (`/submit-need`), emergency safety banner (112 / 911).
- **Auth:** Login (`/login`) and registration (`/register` — `PARTNER`, `COORDINATOR`, or `VOLUNTEER`).
- **Admin:** Partner verification + document downloads (`/admin/partners`), coordinator applications (`/admin/coordinator-apps`), user management (`/admin/users`), plus all coordinator tools.
- **Coordinator:** Situation dashboard (`/dashboard`), public intake queue (`/submissions`), aid needs & offer allocation (`/needs`), resource offers (`/offers`), allocations & volunteer dispatch assignment (`/allocations`), dispatches (`/dispatches`), delivery proof review (`/delivery-proofs`), volunteers directory (`/volunteers`), fulfilment report & CSV export (`/reports`), immutable audit trail (`/audit-events`), and profile (`/coordinator-profile`).
- **Partner:** Organization onboarding, correction resubmission & document upload/download (`/partner/organization`), and resource offers management (`/partner/offers`).
- **Volunteer:** Profile & availability toggle (`/volunteer/profile`), and assigned dispatch tasks with proof submission (`/dispatches`).
