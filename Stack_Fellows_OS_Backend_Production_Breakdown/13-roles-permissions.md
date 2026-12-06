# 13 — Roles & Permissions

Suggested roles: CEO/Super Admin, Admin (if distinct and explicitly approved), Project Manager, Team Member, Finance Manager.

Starting policy:
- CEO: full access.
- Admin: configurable operational access; privileged role grants restricted.
- Project Manager: assigned clients/projects and related tasks.
- Team Member: own tasks and explicitly shared project information.
- Finance Manager: finance records, not unrestricted HR access.

Deny by default. Enforce permissions on every protected server query/mutation, including direct API/server-action calls. Scope records by ownership/assignment. Never trust a role sent by the browser. Prevent self-elevation. Audit role changes and privileged actions.

The intended CEO identity is `ceo@stackfellows.com`; verify/provision through the trusted auth provider and assign CEO role securely. Do not hardcode the password or create a login bypass.
