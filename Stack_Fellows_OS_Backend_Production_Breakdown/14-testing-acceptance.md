# 14 — Testing & Acceptance

Authentication: valid/invalid login, rate limiting, logout/session invalidation, reset flow, protected routes, CEO role and disabled users.

Database: local and Vercel connectivity, migrations without data loss, constraints/indexes and no secret exposure.

CRUD: clients, projects, milestones, tasks, team, expenses, invoices, quotations, payments, notifications and documents.

Finance: invoice totals, partial payments, balances, overdue state, decimal precision, no double counting and audit history.

Permissions: test each role against page access, direct API/server action access, cross-client/project access, salary/finance records and role escalation.

Dummy data: no production mock imports, fake login bypass or fallback to sample data; empty database shows proper empty states.

A module is complete only when real DB reads/writes, validation, authorization, loading/error/empty states and end-to-end tests pass.
