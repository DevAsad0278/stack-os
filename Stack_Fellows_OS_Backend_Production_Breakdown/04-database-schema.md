# 04 — Database Schema

This is a logical target model, not permission to duplicate or overwrite live tables. Inspect the existing schema first and map existing tables before writing migrations.

Suggested entities:
- profiles/users, roles, user_roles, permissions
- departments, employees
- clients, client_activities
- projects, project_members, milestones
- tasks, task_comments, task_subtasks
- quotes, quote_items
- invoices, invoice_items, payments
- expenses, income_records (only if needed without double counting)
- documents, notifications, activity_logs, company_settings

Relationships:
- Client has projects, quotes, invoices and activities.
- Project belongs to a client and has members, milestones, tasks, documents and expenses.
- Task may belong to a project and has assignee/comments/subtasks.
- Invoice has line items and one or more payments.

Use stable primary keys, foreign keys, unique constraints, indexes for common filters, UTC timestamps, numeric/decimal money types, audit fields and safe archival. Use transactions for payment allocation. Financial history must remain available after client archival.

Migration discipline: additive migrations where practical, reviewed SQL, backup first, rollback notes. Never drop/truncate tables or delete records without explicit owner approval.
