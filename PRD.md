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
