# 03 — Authentication & CEO Admin

Implement real server-verified authentication; a UI-only login is not sufficient.

Intended initial CEO identity: `ceo@stackfellows.com`. The initial password supplied in chat must not be reused; require a new password before production.

First inspect existing auth. Reuse it if secure. Otherwise choose one consistent provider, such as Supabase Auth with server-side cookie/session handling or Auth.js. Avoid building custom password/session logic without a strong reason.

Provision the CEO user using a one-time trusted server-side script or provider dashboard:
- Idempotent; no duplicate user creation.
- Match email case-insensitively.
- Assign CEO/Super Admin role server-side.
- Never allow public signup to assign privileged roles.
- Never hardcode a password or create an admin bypass.
- Use provider-managed secure password hashing.
- Require password reset/change if a temporary credential was used.

Implement login, logout, forgot/reset password, secure sessions, session revocation, rate limiting, generic login failure messages and protected-route redirects. Every server action/API must authenticate and authorize independently.
