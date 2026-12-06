-- Stack Fellows OS — Additive PostgreSQL Schema Migration (0001)
-- Safe for existing Supabase databases: uses IF NOT EXISTS and never drops/truncates tables.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS sf_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  phone TEXT,
  job_title TEXT NOT NULL DEFAULT 'Team Member',
  department TEXT NOT NULL DEFAULT 'Development',
  role TEXT NOT NULL DEFAULT 'Team Member' CHECK (role IN ('CEO', 'Project Manager', 'Team Member', 'Finance Manager')),
  join_date DATE NOT NULL DEFAULT CURRENT_DATE,
  employment_status TEXT NOT NULL DEFAULT 'Active' CHECK (employment_status IN ('Active', 'On Leave', 'Inactive')),
  avatar_initials TEXT NOT NULL DEFAULT 'SF',
  manager_id UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  monthly_salary_pkr NUMERIC(14, 2) NOT NULL DEFAULT 0,
  leave_balance_days INTEGER NOT NULL DEFAULT 14,
  attendance_rate NUMERIC(5, 2) NOT NULL DEFAULT 100,
  must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_sf_users_email_lower ON sf_users (LOWER(email));

CREATE TABLE IF NOT EXISTS sf_leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES sf_users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('Annual', 'Sick', 'Casual')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sf_clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT 'Pakistan',
  address TEXT NOT NULL DEFAULT '',
  website TEXT,
  lead_source TEXT NOT NULL DEFAULT 'Referral',
  client_type TEXT NOT NULL DEFAULT 'Project-Based',
  owner_id UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'Lead' CHECK (status IN ('Lead', 'Prospect', 'Active', 'Inactive', 'Archived')),
  lead_stage TEXT NOT NULL DEFAULT 'New Lead' CHECK (lead_stage IN ('New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost')),
  notes TEXT NOT NULL DEFAULT '',
  last_activity_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sf_clients_status ON sf_clients (status);
CREATE INDEX IF NOT EXISTS idx_sf_clients_owner ON sf_clients (owner_id);

CREATE TABLE IF NOT EXISTS sf_client_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES sf_clients(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('Call', 'Meeting', 'Email', 'Note', 'Status Change')),
  summary TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sf_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  client_id UUID NOT NULL REFERENCES sf_clients(id) ON DELETE RESTRICT,
  description TEXT NOT NULL DEFAULT '',
  project_type TEXT NOT NULL DEFAULT 'Web Application',
  budget NUMERIC(14, 2) NOT NULL DEFAULT 0,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  target_deadline DATE NOT NULL,
  delivery_date DATE,
  handover_notes TEXT,
  deliverable_url TEXT,
  manager_id UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  status TEXT NOT NULL DEFAULT 'Planning' CHECK (status IN ('Planning', 'In Progress', 'Review', 'Completed', 'Delivered', 'On Hold', 'Cancelled')),
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sf_projects_client ON sf_projects (client_id);
CREATE INDEX IF NOT EXISTS idx_sf_projects_status ON sf_projects (status);

CREATE TABLE IF NOT EXISTS sf_project_members (
  project_id UUID NOT NULL REFERENCES sf_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES sf_users(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, user_id)
);

CREATE TABLE IF NOT EXISTS sf_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES sf_projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  due_date DATE NOT NULL,
  owner_id UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Completed')),
  completion_date DATE
);

CREATE TABLE IF NOT EXISTS sf_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES sf_projects(id) ON DELETE SET NULL,
  client_id UUID REFERENCES sf_clients(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  assignee_id UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  creator_id UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  status TEXT NOT NULL DEFAULT 'To Do' CHECK (status IN ('To Do', 'In Progress', 'In Review', 'Blocked', 'Done')),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sf_tasks_assignee ON sf_tasks (assignee_id);
CREATE INDEX IF NOT EXISTS idx_sf_tasks_project ON sf_tasks (project_id);
CREATE INDEX IF NOT EXISTS idx_sf_tasks_due ON sf_tasks (due_date);

CREATE TABLE IF NOT EXISTS sf_task_subtasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES sf_tasks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  done BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS sf_task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES sf_tasks(id) ON DELETE CASCADE,
  author_id UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sf_quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  number TEXT NOT NULL UNIQUE,
  client_id UUID NOT NULL REFERENCES sf_clients(id) ON DELETE RESTRICT,
  project_id UUID REFERENCES sf_projects(id) ON DELETE SET NULL,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_until DATE NOT NULL,
  discount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  tax_rate NUMERIC(5, 2) NOT NULL DEFAULT 0,
  terms TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Sent', 'Accepted', 'Rejected', 'Expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sf_quotation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES sf_quotations(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity NUMERIC(10, 2) NOT NULL DEFAULT 1,
  unit_price NUMERIC(14, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sf_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  number TEXT NOT NULL UNIQUE,
  client_id UUID NOT NULL REFERENCES sf_clients(id) ON DELETE RESTRICT,
  project_id UUID REFERENCES sf_projects(id) ON DELETE SET NULL,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  discount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  tax_rate NUMERIC(5, 2) NOT NULL DEFAULT 0,
  terms TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Issued', 'Partially Paid', 'Paid', 'Overdue', 'Void')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sf_invoices_client ON sf_invoices (client_id);
CREATE INDEX IF NOT EXISTS idx_sf_invoices_status ON sf_invoices (status);

CREATE TABLE IF NOT EXISTS sf_invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES sf_invoices(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity NUMERIC(10, 2) NOT NULL DEFAULT 1,
  unit_price NUMERIC(14, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sf_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES sf_invoices(id) ON DELETE RESTRICT,
  client_id UUID NOT NULL REFERENCES sf_clients(id) ON DELETE RESTRICT,
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  method TEXT NOT NULL,
  reference TEXT NOT NULL DEFAULT '',
  receipt_number TEXT NOT NULL UNIQUE,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Draft', 'Confirmed', 'Voided')),
  created_by UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sf_income_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference TEXT NOT NULL UNIQUE,
  client_id UUID NOT NULL REFERENCES sf_clients(id) ON DELETE RESTRICT,
  project_id UUID REFERENCES sf_projects(id) ON DELETE SET NULL,
  date_received DATE NOT NULL DEFAULT CURRENT_DATE,
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL,
  category TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Draft', 'Confirmed', 'Voided')),
  created_by UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sf_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference TEXT NOT NULL UNIQUE,
  payee TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL,
  recurring BOOLEAN NOT NULL DEFAULT FALSE,
  project_id UUID REFERENCES sf_projects(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Draft', 'Confirmed', 'Voided')),
  created_by UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sf_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  size_label TEXT NOT NULL DEFAULT '0 KB',
  uploaded_by UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  upload_date DATE NOT NULL DEFAULT CURRENT_DATE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('Client', 'Project', 'Invoice', 'Employee', 'Company')),
  entity_id UUID,
  entity_label TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'All Team' CHECK (visibility IN ('All Team', 'Managers', 'Finance & CEO', 'CEO Only')),
  storage_key TEXT
);

CREATE TABLE IF NOT EXISTS sf_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES sf_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sf_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID REFERENCES sf_users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('Task', 'Project', 'Finance', 'HR')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  href TEXT NOT NULL DEFAULT '/home',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sf_calendar_meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS sf_company_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  company_name TEXT NOT NULL DEFAULT 'Stack Fellows (Pvt.) Ltd.',
  tagline TEXT NOT NULL DEFAULT 'Software Engineering & Digital Product Studio',
  email TEXT NOT NULL DEFAULT 'ceo@stackfellows.com',
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  website TEXT NOT NULL DEFAULT '',
  tax_id TEXT NOT NULL DEFAULT '',
  default_currency TEXT NOT NULL DEFAULT 'PKR',
  default_tax_rate NUMERIC(5, 2) NOT NULL DEFAULT 0,
  invoice_prefix TEXT NOT NULL DEFAULT 'INV-2026-',
  quote_prefix TEXT NOT NULL DEFAULT 'QT-2026-',
  payment_instructions TEXT NOT NULL DEFAULT ''
);

INSERT INTO sf_company_settings (id) VALUES ('default') ON CONFLICT (id) DO NOTHING;
