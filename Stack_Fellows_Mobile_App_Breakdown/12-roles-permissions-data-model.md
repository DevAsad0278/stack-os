# 12 — Roles, Permissions & Data Model

## Roles
- CEO / Super Admin
- Project Manager
- Team Member
- Finance Manager
- Optional Client user in a future client app/portal

## Permission principles
- CEO: full access.
- Project Manager: assigned clients/projects and team task coordination.
- Team Member: own tasks and explicitly shared project information.
- Finance Manager: authorized financial records, without unrestricted HR access.
- Client: only their own approved client/project information.

Enforce permissions on the backend/API. Never rely only on hiding mobile tabs.

## Suggested entities
User, Role, Permission, Department, EmployeeProfile, Client, ClientActivity, Project, ProjectMember, Milestone, Task, Subtask, TaskComment, Invoice, InvoiceItem, Quote, QuoteItem, Payment, Expense, IncomeRecord, Document, Notification, ActivityLog, CompanySetting.

## Relationships
- Client has many projects, quotations, invoices, payments and activities.
- Project belongs to one client and has members, milestones, tasks, documents and expenses.
- Task has an assignee and may have subtasks/comments.
- Invoice has line items and payment records.

## Data integrity
Use stable IDs, timestamps, decimal/numeric money types, indexes for common filters and safe archival. Financial history should not disappear when a client is archived.
