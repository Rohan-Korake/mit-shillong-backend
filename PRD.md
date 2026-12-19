# PRD — Shillong University (MIT University Meghalaya) Admissions & Marketing CRM Backend

## 1. Purpose & Scope

Backend REST API for MIT University Meghalaya's Admissions & Marketing CRM. It automates the full prospective student lifecycle—from outreach campaigns and lead capture to multi-channel nurturing, application conversion, document verification, AICTE eligibility checks, fee collection, student roll number generation, registration locks, and academic department handovers[cite: 1, 2, 3].

## 2. Technology Stack

- **Runtime & Language:** Node.js, JavaScript (ES6+ / CommonJS or ESM)
- **Web Framework:** Express.js
- **Database & ODM:** MongoDB, Mongoose
- **Authentication & Security:** JWT (JSON Web Tokens) for stateless auth & refresh tokens, `bcrypt` for password hashing
- **Email Services:** **Resend** (primary transactional/API email delivery) & **Nodemailer** (SMTP fallback / templated internal notifications)
- **Media & Document Storage:** **ImageKit** (private/signed URL storage for student credentials, marksheets, and receipts; public folder/CDN for brand assets)
- **Development Tooling:** Nodemon (auto-reload in local development)

## 3. User Roles & RBAC (7 Personas)

Enforced via JWT payload verification (`auth.middleware.js`) and role guards (`rbac.middleware.js`):

- **`super_admin`**: Staff account creation/deactivation, third-party API configuration, global audit logs, full pipeline analytics.
- **`marketing_manager`**: Outreach campaigns, budgets, dates, school visit/seminar oversight, source attribution (Google Ads, Meta Ads, seminars, newspapers, referrals).
- **`counsellor`**: Log visits/seminars, manage assigned leads, move Kanban stages, send templated emails/SMS/WhatsApp, convert leads to applications, upload documents, initiate handovers.
- **`verification_officer`**: Live application queue, inspect documents via ImageKit signed URLs, run AICTE aggregate/PCM eligibility calculator, approve (`verified`) or reject with remarks.
- **`finance`**: Log fee transactions (prospectus, admission, semester, caution deposit), verify payment references, issue receipts, advance stage to `admitted`.
- **`registrar`**: Verify complete payment history, generate unique roll numbers (e.g., `MIT2026BCS0042`), advance to `registered`, lock records against edits.
- **`academic_dept`**: Read-only program-filtered rosters of handed-over students; acknowledge receipt of physical/digital files.

## 4. API Surface (v1)

Base URL: `/api/v1`

### Auth & Staff

| Method | Endpoint                      | Description                                             |
| :----- | :---------------------------- | :------------------------------------------------------ |
| `POST` | `/api/v1/auth/login`          | Authenticate staff user and issue access/refresh tokens |
| `POST` | `/api/v1/auth/refresh`        | Rotate/issue a new access token using a refresh token   |
| `POST` | `/api/v1/auth/register-staff` | Create a new staff account (RBAC: `super_admin`)        |

### Campaigns

| Method  | Endpoint                | Description                |
| :------ | :---------------------- | :------------------------- |
| `GET`   | `/api/v1/campaigns`     | List outreach campaigns    |
| `POST`  | `/api/v1/campaigns`     | Create a new campaign      |
| `GET`   | `/api/v1/campaigns/:id` | Get campaign details by ID |
| `PATCH` | `/api/v1/campaigns/:id` | Update campaign details    |

### Leads

| Method  | Endpoint                    | Description                                          |
| :------ | :-------------------------- | :--------------------------------------------------- |
| `GET`   | `/api/v1/leads`             | List leads (role-scoped / filterable)                |
| `POST`  | `/api/v1/leads`             | Create a new lead                                    |
| `PATCH` | `/api/v1/leads/:id/stage`   | Transition lead stage (writes to `LeadStageHistory`) |
| `GET`   | `/api/v1/leads/:id/history` | Fetch immutable stage transition history for a lead  |

### Applications

| Method | Endpoint                                     | Description                                      |
| :----- | :------------------------------------------- | :----------------------------------------------- |
| `GET`  | `/api/v1/applications`                       | List student applications                        |
| `POST` | `/api/v1/applications`                       | Create a new application (`APP-2026-XXXX`)       |
| `POST` | `/api/v1/applications/:id/eligibility-check` | Run AICTE 12th aggregate / PCM eligibility check |

### Documents

| Method  | Endpoint                           | Description                                      |
| :------ | :--------------------------------- | :----------------------------------------------- |
| `POST`  | `/api/v1/documents`                | Upload student document to private storage       |
| `GET`   | `/api/v1/documents/:id/signed-url` | Generate short-lived signed URL after RBAC check |
| `PATCH` | `/api/v1/documents/:id/verify`     | Approve or reject a document with remarks        |

### Fees

| Method | Endpoint                   | Description                                                      |
| :----- | :------------------------- | :--------------------------------------------------------------- |
| `GET`  | `/api/v1/fees`             | List fee transactions                                            |
| `POST` | `/api/v1/fees`             | Log a fee transaction (prospectus, admission, semester, caution) |
| `GET`  | `/api/v1/fees/:id/receipt` | Fetch/download fee receipt                                       |

### Registrations

| Method | Endpoint                                        | Description                                                    |
| :----- | :---------------------------------------------- | :------------------------------------------------------------- |
| `POST` | `/api/v1/registrations/:applicationId/finalize` | Generate roll number, advance to `registered`, and lock record |

### Handovers

| Method | Endpoint                            | Description                                                    |
| :----- | :---------------------------------- | :------------------------------------------------------------- |
| `POST` | `/api/v1/handovers`                 | Initiate digital/physical file handover to academic department |
| `POST` | `/api/v1/handovers/:id/acknowledge` | Acknowledge receipt of handed-over student file                |

### Audit & Reports

| Method | Endpoint                 | Description                                      |
| :----- | :----------------------- | :----------------------------------------------- |
| `GET`  | `/api/v1/audit-logs`     | View append-only system audit logs               |
| `GET`  | `/api/v1/reports/funnel` | Retrieve admissions funnel metrics and analytics |
