# 05 — Remove Dummy Data & Connect Real Records

Search the repository for `dummy`, `mock`, `sample`, `seed`, hardcoded client/project/task/user arrays, placeholder KPI/chart values, fake login credentials, localStorage business records and simulated API responses.

Create an inventory of each source and every screen using it. Replace in a safe order:
1. Auth/current user and roles.
2. Clients.
3. Projects and members.
4. Tasks and milestones.
5. Team/employee records.
6. Finance, invoices and payments.
7. Documents and notifications.
8. Dashboard and reports.

Do not merely delete arrays and leave screens broken. Implement and test real database queries/mutations first. Empty database must show real empty states. Database/API failure must show an error, never silently fall back to demo records.

Do not seed fictional business records into production. Keep fixtures only for isolated development and automated tests. Do not truncate existing demo records in the database without producing a cleanup report and receiving owner approval.

Acceptance: no production screen imports mock business records; no fake login path; all lists/details/forms use real data; dashboard calculations derive from authorized database records.
