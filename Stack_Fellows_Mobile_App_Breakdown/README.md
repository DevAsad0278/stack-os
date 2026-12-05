# Stack Fellows OS — Mobile App Breakdown

This package is the **mobile application specification**, not the previous web-dashboard specification.

## Product
A mobile-first company management app for Stack Fellows. It lets authorized users manage clients, projects, tasks, team operations, finance records, invoices and business activity from a phone.

## Recommended technology
- Expo + React Native
- TypeScript
- Expo Router
- React Native Paper or NativeWind (choose one UI approach)
- TanStack Query for server data
- React Hook Form + Zod for forms
- PostgreSQL through a backend API
- Supabase or managed PostgreSQL for database/auth/storage
- Vercel may host the Next.js/API backend, but it does **not** deploy the native mobile app itself.
- Expo EAS Build for Android/iOS builds.

## Branding
Use the exact supplied Stack Fellows logo artwork. Do not redraw or recolor it.
- Primary magenta: #F20B87
- Deep pink: #BD078F
- Deep purple: #70005F
- Background: #FFFFFF
- Main text: #20202A
- Secondary text: #777783
- Borders: #EEEEF1

## Included documents
1. Product overview and mobile navigation
2. Brand and mobile design system
3. Splash, onboarding and authentication
4. Mobile home dashboard
5. Client CRM
6. Project management
7. Tasks and calendar
8. Team and HR
9. Finance and expenses
10. Invoices and quotations
11. Notifications, documents and activity
12. Roles, permissions and data model
13. App architecture and API integration
14. Build, testing and release roadmap

## Scope rule
This specification describes a native Android/iOS app experience. Do not turn it into a desktop website with a sidebar. Use phone-native navigation, safe areas, bottom tabs, stacked screens, touch-sized controls and mobile forms.

Build the first version with realistic dummy data and working local interactions. Clearly label demo-only behavior. Connect real authentication, database, file storage, messaging and AI only in later integration phases.
