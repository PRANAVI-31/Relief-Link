# ReliefLink – Disaster Resource Coordination Platform (Frontend)

> **Tagline:** Coordinate verified needs, available supplies and field delivery.

> **Safety Notice:** ReliefLink supports non-emergency community aid coordination. For urgent life-threatening emergencies, contact official emergency services immediately. This platform does not replace emergency response services.

---

## Tech Stack
- **React 19** (JavaScript, functional components & Hooks)
- **Vite 8**
- **React Router DOM 7**
- **Axios** (with JWT Bearer interceptors)
- **Bootstrap 5** (`data-bs-theme="dark"` + custom dark theme in `src/styles/theme.css`)
- **Recharts** & **Lucide React**

---

## 1. Extract & Install Dependencies

1. Extract `relieflink-frontend.zip` into a working folder.
2. Open a terminal inside the extracted `relieflink-frontend` directory:
   ```bash
   cd relieflink-frontend
   ```
3. Install Node dependencies (requires Node.js 18+ and npm):
   ```bash
   npm install
   ```

---

## 2. Environment Variable Setup

Create a `.env` file in the project root by copying `.env.example`:

```bash
cp .env.example .env
```
(Or on Windows PowerShell: `Copy-Item .env.example .env`)

Default `.env.example` values:
```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_DEFAULT_DEMO_MODE=false
```

- `VITE_API_BASE_URL`: Base URL of your Spring Boot REST API running on port `8080`.
- `VITE_DEFAULT_DEMO_MODE`: Keep `false` when integrating with Spring Boot. Users can still toggle **Demo Mode** from the top bar or `/login` to preview workflows offline without a backend.

---

## 3. Run the Frontend

Start the Vite development server:
```bash
npm run dev
```
Open **http://localhost:5173/** in your browser.

Additional scripts:
```bash
npm run lint    # Run oxlint checks
npm run build   # Build production bundle into dist/
npm run preview # Preview production build locally
```

---

## 4. Connecting to the Spring Boot Backend (Port `8080`)

### A. Axios & JWT Configuration
- Configured in `src/services/apiClient.js`.
- Reads `VITE_API_BASE_URL` (`http://localhost:8080/api`).
- Attaches `Authorization: Bearer <jwt>` from `localStorage` on every request.
- Clears the local session and redirects to `/login` on HTTP `401`.
- Uses stateless JWT headers (`withCredentials` is `false`).

### B. Required Spring Boot CORS Configuration
Allow requests from the Vite dev server origin (`http://localhost:5173`):
- **Allowed Origins:** `http://localhost:5173`
- **Allowed Methods:** `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`
- **Allowed Headers:** `Authorization`, `Content-Type`
- **Preflight:** Permit `HttpMethod.OPTIONS` on `/**` in `SecurityFilterChain`.

### C. Auth Response Contract
- `POST /api/auth/login` and `POST /api/auth/register` should return:
  ```json
  {
    "token": "<jwt-token>",
    "user": {
      "user_id": 2,
      "full_name": "Priya Nair",
      "email": "coordinator@relieflink.org",
      "phone_number": "9876501122",
      "role": "COORDINATOR",
      "account_status": "ACTIVE"
    }
  }
  ```
- Never include `password_hash` in API responses.

### D. Mapped Backend API Endpoints (`/api/*`)
- **Public:** `GET /api/public/needs/summary`, `POST /api/public/submissions`
- **Auth:** `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`
- **Coordinator:**
  - `GET /api/coordinator/profile`, `PUT /api/coordinator/profile`
  - `GET /api/public-submissions`, `PATCH /api/public-submissions/{id}/review`
  - `GET /api/needs`, `POST /api/needs`, `PATCH /api/needs/{id}/verify`, `PATCH /api/needs/{id}/cancel`
  - `GET /api/offers`, `GET /api/allocations`, `POST /api/needs/{id}/allocations`, `PATCH /api/allocations/{id}/status`
  - `GET /api/volunteers/available`, `GET /api/dispatches`, `POST /api/dispatches`, `PATCH /api/dispatches/{id}/status`
  - `PATCH /api/delivery-proofs/{id}/review`, `GET /api/reports/fulfilment`, `GET /api/audit-events`
- **Partner:**
  - `GET /api/partners/me`, `POST /api/partners`, `POST /api/partners/{id}/documents`, `GET /api/partners/me/allocations`
  - `GET /api/offers/mine`, `POST /api/offers`, `PUT /api/offers/{id}`, `PATCH /api/offers/{id}/status`
- **Volunteer:**
  - `GET /api/volunteers/me`, `PUT /api/volunteers/me`
  - `GET /api/dispatches/mine`, `PATCH /api/dispatches/{id}/status`, `POST /api/dispatches/{id}/confirm-delivery`
- **Admin:**
  - `GET /api/admin/partners`, `POST /api/admin/partners/{id}/review`
  - `GET /api/admin/coordinators`, `POST /api/admin/coordinators/{id}/review`
  - `GET /api/admin/users`, `PATCH /api/admin/users/{id}/status`, `GET /api/audit-events`

---

## 5. Implemented Modules & Role Dashboards

- **Public Portal (`/`):** Landing page, workflow overview, safety notice, privacy-safe area summary, and community need intake (`public_need_submissions`).
- **Coordinator (`/coordinator`):** Approval gate (`coordinator_applications`), 8-KPI dashboard + charts, community needs CRUD & verification (`aid_needs`), public submission triage, verified resource catalogue, two-panel balance-safe allocation workspace (`allocations`), volunteer dispatch assignment (`dispatch_tasks`), delivery proof verification (`delivery_proof`), fulfilment reports + CSV export, and audit timeline (`audit_events`).
- **Partner (`/partner`):** Overview, organization registration (`partner_organizations`), document metadata upload (`partner_documents`), verification review history (`partner_verification_reviews`), resource offers management (`resource_offers`, gated to `VERIFIED` partners), and allocation history.
- **Volunteer (`/volunteer`):** Task overview, assigned dispatches (`pending` -> `accepted`/`declined` -> `picked_up` -> `delivered`), delivery proof submission, availability toggle (`AVAILABLE`/`UNAVAILABLE`), and profile (`volunteer_profile`).
- **Admin (`/admin`):** Governance overview, user account status management (`ACTIVE`/`INACTIVE`/`BLOCKED`), partner verification queue, coordinator application approvals, and audit log viewer.
