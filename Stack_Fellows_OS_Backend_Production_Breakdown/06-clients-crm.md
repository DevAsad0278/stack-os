# 06 — Clients & CRM Backend

Implement server-side paginated list, search, filters, detail, create, update, archive/reactivate, owner assignment, notes and activity history.

Client fields: name/company, contact person, email, phone, WhatsApp, country, address, website, lead source, client type, assigned owner, status and notes.

Statuses: Lead, Contacted, Qualified, Proposal Sent, Won, Lost, Active, Inactive, Archived (map to the existing UI's vocabulary).

Validate with shared schemas; normalize email/phone; detect likely duplicates and warn. Enforce record-level permissions on the server. Never trust owner_id or role supplied by the browser. Link clients to projects, quotations, invoices, payments and activities.

Preserve existing UI. Replace mock hooks with real server data and provide loading, empty, error and success states.
