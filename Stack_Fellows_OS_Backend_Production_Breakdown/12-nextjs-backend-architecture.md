# 12 — Next.js Backend Architecture

Preserve the existing Next.js version and router conventions. Do not upgrade or migrate App Router/Pages Router without a documented need.

Keep DB access server-side. Use a consistent ORM or parameterized SQL. Do not import server-only database modules into client components. Avoid opening an unmanaged database connection per request.

Suggested layers:
- UI components: presentation.
- Route handlers/server actions: request boundary and auth checks.
- Services: business rules and transactions.
- Repositories: database access.
- Schemas: Zod validation.
- Auth/permissions: user identity and access checks.

Every mutation: authenticate, authorize record scope, validate input, execute business logic, use transaction when needed, write audit event, return safe typed result and revalidate affected UI/cache.

Use existing conventions for API routes/server actions. Return safe errors; never expose SQL, stack traces, secrets or provider internals.
