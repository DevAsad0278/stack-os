# MASTER PROMPT — Backend Conversion of Existing Stack Fellows OS

Act as a senior Next.js, TypeScript, PostgreSQL/Supabase, security and QA engineer.

An existing Stack Fellows OS app has already been built in Next.js. Convert this exact existing project into a secure, fully functional application using the owner's existing Supabase PostgreSQL database. Preserve its UI, routes, branding, original logo, white background, magenta/purple palette and mobile responsiveness. Do not rebuild it as a new starter project.

The intended CEO admin email is `ceo@stackfellows.com`. The owner shared the initial admin password and database URL in chat. Treat both credentials as exposed: tell the owner to rotate the database password and change the admin password before production. Never copy, print, hardcode or commit those secrets. Configure fresh credentials only in server-side environment variables and Vercel settings. Never expose DATABASE_URL through NEXT_PUBLIC variables.

## Step 1 — Audit
Inspect package.json, Next.js version, router, routes, components, auth, DB packages, mock data and environment variable names (do not print values). Inspect the live database schema read-only. Report current state and a plan before risky changes.

## Step 2 — Safe database setup
Back up first. Map existing schema before creating tables. Add only missing schema through reviewed migrations. Never drop/truncate tables or delete data without explicit approval. Use numeric money types, foreign keys, indexes, constraints and transactions.

## Step 3 — Real authentication
Reuse secure existing auth or select Supabase Auth/Auth.js. Provision `ceo@stackfellows.com` through trusted server-side tooling and assign CEO/Super Admin role. No hardcoded password, public role elevation or login bypass. Secure sessions, logout, reset flow and rate limiting.

## Step 4 — Replace dummy data
Inventory all mock arrays, static KPIs/charts, fake credentials and local-only business records. Replace them module-by-module with real DB queries/mutations. Do not simply delete mocks. Do not fall back to demo data on empty DB or API failure. Do not seed fake business records in production.

## Step 5 — Make modules functional
- Auth and profiles.
- CEO dashboard and analytics.
- Client CRM.
- Dedicated Project Management: project list/detail, client, manager/members, milestones, tasks, files, finance, activity and defined progress.
- Tasks/comments/subtasks.
- Team and HR with restricted salary access.
- Finance and expenses.
- Quotations, invoices and partial payments.
- Notifications.
- Private documents.
- Activity/audit logs.
- Roles/permissions.
- AI readiness (live provider only when configured).

## Architecture
Follow the existing Next.js conventions. Keep database access server-side. Use validated schemas, service/business logic, repositories/data access, route handlers/server actions and shared authorization. Every protected operation must authenticate and authorize server-side. Use safe errors and audit sensitive writes.

## UX
Keep the current UI. Add real loading, empty, error, success and permission-denied states. Do not introduce a new visual design unless needed for functionality.

## Tests and deployment
Test CRUD, role restrictions including direct API access, financial calculations, file permissions, empty states and Vercel Preview. Configure fresh rotated secrets in Vercel. Use Supabase/Vercel-compatible connection pooling. Apply reviewed migrations and run production smoke tests.

Work incrementally. Do not discard existing code/data. Ask before destructive changes. Do not claim completion without tests. At the end report files changed, migrations, env variable names (never values), tests run, deployment status and blockers.

Final outcome: the existing Stack Fellows OS Next.js app uses real Supabase data, secure CEO authentication, role-based access, functional business modules and no fake production data.
