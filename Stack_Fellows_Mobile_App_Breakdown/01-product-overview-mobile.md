# 01 — Product Overview & Mobile Navigation

## Purpose
Stack Fellows OS Mobile is the companion app for managing company operations on Android and iOS.

## User roles
- CEO / Super Admin
- Project Manager
- Team Member
- Finance Manager
- Optional Client Portal user (future scope)

## Mobile-first navigation
Use a bottom tab bar with 5 primary destinations:
1. Home
2. Clients
3. Projects
4. Tasks
5. More

The More screen contains:
- Team
- Finance
- Invoices & Quotations
- Calendar
- Documents
- Reports
- Notifications
- Settings
- Profile / Sign out

Show tabs and destinations according to the signed-in user's permissions.

## Global mobile shell
- Native status bar and safe-area handling.
- Header with page title and contextual action.
- Bottom tab navigation.
- Stack navigation for detail and create/edit screens.
- Bottom sheets for quick filters and lightweight actions.
- Full-screen forms for complex create/edit flows.
- Pull-to-refresh on data lists.
- Search field and filter chips where relevant.

## Interaction principles
- Touch targets should be comfortable (approximately 44–48pt minimum).
- Avoid dense desktop-style tables; use cards and compact list rows.
- Use native keyboard types for email, phone and numeric fields.
- Preserve form state when navigating where practical.
- Provide loading, empty, error, offline and permission-denied states.
- Confirm destructive actions.
