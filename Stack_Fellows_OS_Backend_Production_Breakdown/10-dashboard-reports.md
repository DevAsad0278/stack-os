# 10 — Real Dashboard & Reports

Replace hardcoded KPI/chart values with authorized server-side database queries.

KPIs: total clients, active projects, completed projects, open/overdue tasks, team members, received revenue for period, expenses paid, net cash movement and outstanding invoice balance.

Charts: monthly received income vs expenses, project status, project progress, leads by status/source and expenses by category.

Use explicit date ranges and consistent metric definitions across dashboard/reports. Aggregate server-side for large datasets. CEO sees company-wide metrics; other roles receive only permitted summaries. Empty database should show zero/empty states, not fabricated fallback values.

Reports: client acquisition, project delivery, task completion, income/expenses, receivables and project-wise financial summary. Exports must use the same authorization scope as the visible report.
