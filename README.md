# ReliefLink — Disaster Resource Coordination

> **Safety Notice:** ReliefLink supports non-emergency community aid coordination only and does **NOT** replace official emergency services. For urgent life-threatening emergencies, contact official emergency services immediately (e.g., 112 / 911).

Full-stack role-based platform connecting **Administrators**, **Field Coordinators**, **Verified Relief Partners**, and **Volunteers** with balance-safe allocations, dispatch tracking, delivery proof verification, and immutable audit trails.

---

## Project Structure

```text
.
├── backend/              # Spring Boot 4.2.1 (Java 17+) REST API
│   ├── src/main/java/    # Controllers, DTOs, entities, repositories, security, workflow services
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── application-local.properties  # Gitignored local DB & JWT secrets
│   ├── src/test/java/    # Unit & Spring Boot context tests
│   ├── pom.xml
│   └── mvnw / mvnw.cmd
├── frontend/             # React 19 + Vite 6 dark-theme console
│   ├── src/              # API client, contexts, shared UI, role pages
│   ├── package.json
│   └── vite.config.js
├── database/             # MySQL 8.x schema, migrations & seed scripts
│   ├── schema.sql        # Full DDL reference matching JPA entities
│   ├── seed_data.sql     # Starter accounts (BCrypt cost 10)
│   ├── demo_data.sql     # Minimal realistic demo records
│   └── migrations/       # Incremental SQL migrations
├── docs/                 # Postman collection & docs
├── uploads/              # Local uploaded partner & verification docs (gitignored)
├── .env.example          # Environment variable template
└── .gitignore            # Consolidated ignore rules (backend, frontend, uploads, secrets)
```

---

## Quick Start

### 1. Database (`database/`)
1. Import [`database/schema.sql`](database/schema.sql) into MySQL 8.x (or use your existing `relief_link` dump).
2. *(For existing older dumps)* Run [`database/migrations/001_add_volunteer_applications.sql`](database/migrations/001_add_volunteer_applications.sql).
3. *(Optional)* Import [`database/demo_data.sql`](database/demo_data.sql) for demo records.

### 2. Backend (`backend/`)
Configure local secrets in `backend/src/main/resources/application-local.properties` (gitignored) or environment variables from [`.env.example`](.env.example).

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
Runs at **http://localhost:8080** (health check: `GET /api/health`).

Run unit tests:
```powershell
cd backend
.\mvnw.cmd test "-Dtest=!BackendApplicationTests"
```

### 3. Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev
```
Runs at **http://localhost:5173** (allowed by default in backend CORS).

---

## Roles & Verification Policy

| Role | Responsibility | Verification Flow |
|---|---|---|
| **ADMIN** | Governance only: partner verification, coordinator/volunteer applications, user status, reports & audit logs | Provisioned directly in DB (self-registration blocked → `403`) |
| **COORDINATOR** | Intake queue, resource requests & needs, partner offers, allocations, dispatches, delivery proofs, volunteer tracking (region-assigned by Admin) | Submits credentials + authorization doc on `/register`; starts `INACTIVE` until Admin approves |
| **PARTNER** | Organization onboarding, document uploads, viewing verified coordinator requests, publishing resource offers | Registers and uploads org docs; publishing offers blocked until org is `VERIFIED` |
| **VOLUNTEER** | Availability, assigned dispatch tasks (pickup & delivery details), submitting delivery proof | Submits profile + Aadhaar/ID proof + ID doc on `/register`; starts `INACTIVE` until Admin approves |

---

## Security & Reliability Highlights
- **JWT (HS256)** authentication with BCrypt password hashing.
- **Rate limiting** on login, registration, and public intake (`429 Too Many Requests`).
- **Magic-byte file upload checks** (PDF/PNG/JPEG, 5 MB limit, UUID filenames, path-traversal guards, orphan cleanup).
- **Pessimistic locking** (`FOR UPDATE`) preventing concurrent over-allocation and dispatch races.
- **Duplicate-offer blocking** when a partner responds to the same coordinator request.
- **Formula-injection-safe CSV export** on fulfilment reports.
- **Immutable audit trail** for authentication, approvals, region assignments, allocations, and deliveries.
