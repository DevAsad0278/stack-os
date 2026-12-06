# 08 — Tasks, Team & HR Backend

Tasks: create/read/update/archive, assign/reassign, status/priority changes, comments, subtasks, project/milestone links, filters and overdue logic.

Statuses: To Do, In Progress, In Review, Blocked, Done. Priorities: Low, Medium, High, Urgent.

Team: employee directory, profile, department, job title, active status, project assignments and workload.

HR if enabled: attendance, leave requests/approvals and restricted salary records.

Team members can update only permitted fields on their own tasks/profile. Managers manage tasks only within authorized projects. Salary and HR notes require explicit permission and backend enforcement.

Create in-app notifications for assignment, due-soon and overdue events. External email/push delivery is a separate integration; do not claim messages were sent without a provider.
