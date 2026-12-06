# Stack Fellows OS — Backend & Production Conversion

Purpose: convert the existing Next.js Stack Fellows OS into a secure, fully functional application using the existing Supabase PostgreSQL database.

**Preserve the existing Next.js app, UI, routes, mobile responsiveness, logo and branding. Do not rebuild it as a new project.**

## Security first
Database and admin credentials were shared in chat and must be treated as exposed. Rotate the Supabase database password and change the admin password before production use. Never copy secrets from chat into code or documentation. Use server-only environment variables and Vercel environment settings. Never expose DATABASE_URL through NEXT_PUBLIC variables.

## Existing context
- Existing application: Next.js + TypeScript.
- Database: existing Supabase PostgreSQL.
- Deployment: Vercel.
- Intended CEO admin email: `ceo@stackfellows.com`.
- Do not repeat or hardcode the password supplied in chat. Provision the account securely and assign the CEO role server-side.

## Package contents
01 app audit; 02 secrets/environment; 03 authentication/admin; 04 database schema; 05 dummy-data removal; 06 CRM; 07 project management; 08 tasks/team/HR; 09 finance/invoices/payments; 10 dashboard/reports; 11 notifications/documents/activity; 12 Next.js backend architecture; 13 roles/permissions; 14 testing; 15 Vercel deployment; 16 AI readiness; plus `AGENT_MASTER_PROMPT.md`.

## Non-negotiable
- Audit repository and live schema before editing.
- Back up before database changes.
- Use reviewed, preferably additive migrations.
- Never drop/truncate data without explicit approval.
- No fake production seed data or fake login bypass.
- Enforce authorization server-side for every protected operation.
- Do not claim a module is complete until end-to-end tests pass.
