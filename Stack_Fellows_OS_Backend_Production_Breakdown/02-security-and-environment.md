# 02 — Security & Environment

The database URL and admin password shared in chat are exposed. Rotate the Supabase database password and change the admin password before production. Revoke old sessions/tokens and review Git history/logs for accidental exposure.

Use `.env.local` locally and Vercel Environment Variables for deployments. Ensure env files are gitignored. Use `.env.example` with placeholders only:

```env
DATABASE_URL="REPLACE_WITH_ROTATED_SUPABASE_POOLER_URL"
DIRECT_URL="REPLACE_WITH_DIRECT_URL_IF_REQUIRED"
AUTH_SECRET="GENERATE_A_LONG_RANDOM_SECRET"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Only add variables actually required by the selected ORM/auth provider. Keep all database/auth secrets server-side. Never use `NEXT_PUBLIC_DATABASE_URL`.

For Supabase:
- Confirm the correct project and region.
- Choose compatible pooled runtime connection and direct migration connection if the ORM requires both.
- Verify SSL and pooler mode/port against current provider and ORM documentation.
- Test locally and on Vercel Preview.
- Avoid connection exhaustion in serverless runtime.

Never log credentials, passwords, tokens, cookies or full connection strings. Validate all inputs server-side, use parameterized queries, rate-limit sensitive routes and use secure HttpOnly/SameSite cookies as appropriate.
