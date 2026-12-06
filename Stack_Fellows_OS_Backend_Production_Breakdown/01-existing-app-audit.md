# 01 — Existing App Audit

Before coding, inspect package.json, installed Next.js version, App Router/Pages Router, routes, layouts, UI components, auth, database packages, dummy data sources and environment variable names. Never print secret values.

Inspect the existing Supabase schema read-only. Identify tables, columns, constraints, indexes, relationships and existing records. Do not assume old documentation matches the live database.

Deliver an inventory of:
- Existing screens/modules and components to preserve.
- Every mock-data file and its consumers.
- Existing auth and authorization behavior.
- Existing tables and missing schema.
- Database, deployment and security gaps.

Preserve current design, original logo, white background, magenta/purple branding and mobile responsiveness.

Before migrations: confirm project, take backup, prepare migration SQL, review it, test in a non-production environment where possible. Do not destructively alter production data.
