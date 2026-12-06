# 11 — Notifications, Documents & Activity

In-app notifications: task assigned/due/overdue, project deadline approaching, invoice overdue, payment recorded and leave approval. Include unread count, mark read/all read, filters and links to related records.

Documents: store metadata in PostgreSQL and file bytes in private object storage such as Supabase Storage. Link files to clients/projects/invoices/employees. Check permissions before issuing signed download URLs. Validate size/type. Do not expose confidential files in public buckets.

Activity log: actor, action, entity type/id, timestamp and safe metadata for client/project/task/invoice/payment/expense/role changes.

Never log passwords, database URLs, full tokens or sensitive file contents. External notifications require provider configuration and must not be falsely reported as sent.
