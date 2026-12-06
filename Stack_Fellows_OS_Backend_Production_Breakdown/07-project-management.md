# 07 — Dedicated Project Management Module

Add/complete Projects as a first-class module inside the existing Stack Fellows OS Next.js app, not as a separate unrelated website.

Features: searchable/paginated project list; filters by status/client/manager/priority/deadline; create/view/edit/archive; client link; manager and member assignments; milestones; tasks; files; finance; activity history and delivery/handover record.

Project fields: unique reference, name, client, description/scope, type, agreed budget, start date, target deadline, manager, members, priority, status and timestamps.

Statuses: Planning, In Progress, Review, Completed, Delivered, On Hold, Cancelled.

Detail sections: Overview, Tasks, Milestones, Team, Files, Finance, Activity.

Progress must use a documented calculation, such as completed tasks divided by non-cancelled tasks, or weighted milestones. Never show arbitrary hardcoded percentages. Budget, invoiced revenue and received cash are distinct concepts.

CEO can access all projects. Project managers manage assigned projects. Team members access only permitted project records. Finance access is limited to authorized financial fields.
