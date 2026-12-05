# 13 — Mobile App Architecture & API

## Recommended stack
- Expo + React Native
- TypeScript
- Expo Router
- React Native Paper OR NativeWind (choose one consistent UI system)
- TanStack Query for API/server state
- React Hook Form + Zod for forms
- SecureStore for secure token storage
- PostgreSQL backend
- Supabase or a custom API for authentication, database and storage

## Folder structure
```text
app/
  (auth)/
    splash.tsx
    login.tsx
    forgot-password.tsx
  (tabs)/
    _layout.tsx
    home.tsx
    clients.tsx
    projects.tsx
    tasks.tsx
    more.tsx
  clients/
    [clientId].tsx
    new.tsx
  projects/
    [projectId].tsx
    new.tsx
  tasks/
    [taskId].tsx
    new.tsx
  team/
  finance/
  invoices/
  quotations/
  calendar/
  notifications/
  settings/
components/
  common/
  navigation/
  forms/
  cards/
features/
  clients/
  projects/
  tasks/
  finance/
lib/
  api/
  auth/
  permissions/
  validation/
  formatters/
data/
  dummy/
types/
```

## API domains
- Authentication and session
- Users and roles
- Clients and lead activities
- Projects and milestones
- Tasks and comments
- Finance and expenses
- Invoices, quotations and payments
- Documents
- Notifications and activity

## Frontend prototype
- Central typed dummy data.
- Functional navigation and forms.
- Search and filters.
- Local create/edit/status changes.
- Demo data clearly identified.
- No false claims of real server persistence or integrations.

## Vercel note
Vercel can host a Next.js backend/API if chosen. The native Expo app is built and distributed using Expo EAS Build and app stores/direct APK distribution. Do not describe a native app as deployed to Vercel.
