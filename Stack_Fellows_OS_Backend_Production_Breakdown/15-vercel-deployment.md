# 15 — Vercel Production Deployment

Before deploy: rotate exposed credentials, confirm schema/backups, review migrations, ensure env files are gitignored, run lint/typecheck/tests/build and verify no secret is bundled in client assets.

Set required variables in Vercel Development/Preview/Production scopes. Use fresh rotated secrets. Example names only: DATABASE_URL, DIRECT_URL (only if required), AUTH_SECRET, NEXT_PUBLIC_APP_URL. Never put secrets in NEXT_PUBLIC variables.

Deploy Preview first. Smoke-test auth and core CRUD. Apply reviewed production migrations using the documented migration connection. Deploy production and verify CEO login, role restrictions, CRUD, dashboard calculations and absence of demo records.

Use a connection strategy compatible with Vercel serverless runtime and Supabase pooling. Verify pooler mode/port and ORM compatibility using current provider documentation. Monitor logs and connection counts. Maintain backup and rollback plan.
