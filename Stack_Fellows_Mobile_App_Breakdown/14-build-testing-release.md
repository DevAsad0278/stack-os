# 14 — Build, Testing & Release Roadmap

## Phase 1 — App foundation
- Expo project setup
- Brand tokens and typography
- Splash screen
- Login and forgot-password UI
- Bottom tab navigation
- Shared components

## Phase 2 — Core company workflow
- Home dashboard
- Client list and profiles
- Project list and details
- Task list and details
- Create/edit forms with dummy data

## Phase 3 — Team and business operations
- Team directory and profiles
- Finance and expenses
- Invoices and quotations
- Notifications and activity feed

## Phase 4 — Backend integration
- Authentication
- PostgreSQL database
- API integration
- Server-side role permissions
- Private file storage
- Audit logging

## Phase 5 — Advanced features
- Push notifications
- WhatsApp/email integrations
- Reports and analytics
- AI assistant with permission-scoped data
- Optional client portal

## Testing checklist
- Test on Android and iOS screen sizes.
- Check safe areas, keyboard overlap and scrolling.
- Check navigation/back behavior.
- Test forms and validation.
- Test loading, empty, offline and error states.
- Test role-based access.
- Test invoice and payment calculations.
- Verify no secret keys are bundled in the app.
- Test secure token storage and logout.
- Test accessibility and touch target sizes.

## Release
- Use Expo EAS Build for Android and iOS.
- Configure app name, icon, splash assets and package identifiers.
- Create internal testing builds before public release.
- Prepare store metadata and privacy disclosures.
- Keep production API credentials in secure build environment variables.

## MVP recommendation
Start with splash/login, home, clients, projects, tasks and More navigation. Use dummy data first. Connect real authentication and database before entering actual client, employee or finance information.
