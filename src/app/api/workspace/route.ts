import { NextResponse } from 'next/server';
import { query } from '@/lib/db/pool';
import { requireAuth } from '@/lib/auth/guards';
import { hasCapability } from '@/lib/permissions';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { user } = auth;
  const canSalaries = hasCapability(user.role, 'team.viewSalaries');
  const canFinance = hasCapability(user.role, 'finance.view');
  const canInvoices = hasCapability(user.role, 'invoices.manage');
  const canViewAllTasks = hasCapability(user.role, 'tasks.viewAll');

  try {
    const [
      teamRows,
      leaveRows,
      clientRows,
      clientActivityRows,
      projectRows,
      projectMemberRows,
      milestoneRows,
      taskRows,
      subtaskRows,
      commentRows,
      docRows,
      activityRows,
      notifRows,
      meetingRows,
      settingRows,
    ] = await Promise.all([
      query(
        `SELECT id, name, email, phone, job_title, department, role, join_date::text, employment_status, avatar_initials, avatar_url, manager_id,
                ${canSalaries ? 'monthly_salary_pkr::float8' : '0::float8 AS monthly_salary_pkr'},
                leave_balance_days, attendance_rate::float8
         FROM sf_users WHERE active = TRUE ORDER BY name ASC`
      ),
      query(
        `SELECT id, user_id, type, start_date::text, end_date::text, reason, status
         FROM sf_leave_requests ORDER BY created_at DESC`
      ),
      query(
        `SELECT id, name, company, contact_person, email, phone, whatsapp, country, address, website,
                lead_source, client_type, owner_id, status, lead_stage, notes, last_activity_at::text, created_at::text
         FROM sf_clients ORDER BY created_at DESC`
      ),
      query(
        `SELECT id, client_id, actor_id, type, summary, timestamp::text
         FROM sf_client_activities ORDER BY timestamp DESC LIMIT 100`
      ),
      query(
        `SELECT id, reference, name, client_id, description, project_type,
                ${canFinance || hasCapability(user.role, 'projects.manage') ? 'budget::float8' : '0::float8 AS budget'},
                start_date::text, target_deadline::text, delivery_date::text, handover_notes, deliverable_url,
                manager_id, priority, status, archived, created_at::text, updated_at::text
         FROM sf_projects ORDER BY created_at DESC`
      ),
      query(`SELECT project_id, user_id FROM sf_project_members`),
      query(
        `SELECT id, project_id, title, description, due_date::text, owner_id, status, completion_date::text
         FROM sf_milestones ORDER BY due_date ASC`
      ),
      canViewAllTasks
        ? query(
            `SELECT id, project_id, client_id, title, description, assignee_id, creator_id, priority, status, start_date::text, due_date::text, created_at::text
             FROM sf_tasks ORDER BY due_date ASC`
          )
        : query(
            `SELECT id, project_id, client_id, title, description, assignee_id, creator_id, priority, status, start_date::text, due_date::text, created_at::text
             FROM sf_tasks WHERE assignee_id = $1 OR creator_id = $1 ORDER BY due_date ASC`,
            [user.id]
          ),
      query(`SELECT id, task_id, title, done FROM sf_task_subtasks`),
      query(`SELECT id, task_id, author_id, body, created_at::text FROM sf_task_comments ORDER BY created_at ASC`),
      query(
        `SELECT id, file_name, file_type, size_label, uploaded_by, upload_date::text, entity_type, entity_id, entity_label, visibility, file_url
         FROM sf_documents ORDER BY upload_date DESC`
      ),
      query(
        `SELECT id, actor_id, action, entity_type, entity_id, summary, timestamp::text
         FROM sf_activity_logs ORDER BY timestamp DESC LIMIT 50`
      ),
      query(
        `SELECT id, recipient_id, type, title, message, read, href, created_at::text
         FROM sf_notifications WHERE recipient_id IS NULL OR recipient_id = $1 ORDER BY created_at DESC LIMIT 50`,
        [user.id]
      ),
      query(`SELECT id, title, date::text, time, notes FROM sf_calendar_meetings ORDER BY date ASC`),
      query(`SELECT * FROM sf_company_settings WHERE id = 'default' LIMIT 1`),
    ]);

    const [quoteRows, quoteItemRows, invoiceRows, invoiceItemRows, paymentRows, incomeRows, expenseRows] =
      canFinance || canInvoices
        ? await Promise.all([
            query(`SELECT id, number, client_id, project_id, issue_date::text, valid_until::text, discount::float8, tax_rate::float8, terms, status FROM sf_quotations ORDER BY created_at DESC`),
            query(`SELECT id, quotation_id, description, quantity::float8, unit_price::float8 FROM sf_quotation_items`),
            query(`SELECT id, number, client_id, project_id, issue_date::text, due_date::text, discount::float8, tax_rate::float8, terms, status FROM sf_invoices ORDER BY created_at DESC`),
            query(`SELECT id, invoice_id, description, quantity::float8, unit_price::float8 FROM sf_invoice_items`),
            query(`SELECT id, invoice_id, client_id, amount::float8, date::text, method, reference, receipt_number, notes, status, created_by FROM sf_payments ORDER BY date DESC`),
            canFinance
              ? query(`SELECT id, reference, client_id, project_id, date_received::text, amount::float8, payment_method, category, notes, status, created_by FROM sf_income_records ORDER BY date_received DESC`)
              : Promise.resolve([]),
            canFinance
              ? query(`SELECT id, reference, payee, category, description, date::text, amount::float8, payment_method, recurring, project_id, status, created_by FROM sf_expenses ORDER BY date DESC`)
              : Promise.resolve([]),
          ])
        : [[], [], [], [], [], [], []];

    const membersByProject = new Map<string, string[]>();
    for (const pm of projectMemberRows as { project_id: string; user_id: string }[]) {
      const list = membersByProject.get(pm.project_id) ?? [];
      list.push(pm.user_id);
      membersByProject.set(pm.project_id, list);
    }

    const s = settingRows[0] as Record<string, unknown> | undefined;

    return NextResponse.json({
      user,
      team: teamRows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        phone: hasCapability(user.role, 'team.manageHR') || r.id === user.id ? r.phone : undefined,
        jobTitle: r.job_title,
        department: r.department,
        role: r.role,
        joinDate: r.join_date,
        employmentStatus: r.employment_status,
        avatarInitials: r.avatar_initials,
        avatarUrl: r.avatar_url ?? undefined,
        managerId: r.manager_id,
        monthlySalaryPkr: r.monthly_salary_pkr ?? 0,
        leaveBalanceDays: r.leave_balance_days,
        attendanceRate: r.attendance_rate,
      })),
      leaveRequests: leaveRows.map((l) => ({
        id: l.id,
        userId: l.user_id,
        type: l.type,
        startDate: l.start_date,
        endDate: l.end_date,
        reason: l.reason,
        status: l.status,
      })),
      clients: clientRows.map((c) => ({
        id: c.id,
        name: c.name,
        company: c.company,
        contactPerson: c.contact_person,
        email: c.email,
        phone: c.phone,
        whatsapp: c.whatsapp,
        country: c.country,
        address: c.address,
        website: c.website,
        leadSource: c.lead_source,
        clientType: c.client_type,
        ownerId: c.owner_id,
        status: c.status,
        leadStage: c.lead_stage,
        createdAt: c.created_at,
        lastActivityAt: c.last_activity_at,
        notes: c.notes,
      })),
      clientActivities: clientActivityRows.map((a) => ({
        id: a.id,
        clientId: a.client_id,
        actorId: a.actor_id,
        type: a.type,
        summary: a.summary,
        timestamp: a.timestamp,
      })),
      projects: projectRows.map((p) => ({
        id: p.id,
        reference: p.reference,
        name: p.name,
        clientId: p.client_id,
        description: p.description,
        projectType: p.project_type,
        budget: p.budget ?? 0,
        startDate: p.start_date,
        targetDeadline: p.target_deadline,
        deliveryDate: p.delivery_date,
        handoverNotes: p.handover_notes,
        deliverableUrl: p.deliverable_url,
        managerId: p.manager_id,
        memberIds: membersByProject.get(String(p.id)) ?? [],
        priority: p.priority,
        status: p.status,
        archived: p.archived,
        createdAt: p.created_at,
        updatedAt: p.updated_at,
      })),
      milestones: milestoneRows.map((m) => ({
        id: m.id,
        projectId: m.project_id,
        title: m.title,
        description: m.description,
        dueDate: m.due_date,
        ownerId: m.owner_id,
        status: m.status,
        completionDate: m.completion_date,
      })),
      tasks: taskRows.map((t) => ({
        id: t.id,
        projectId: t.project_id,
        clientId: t.client_id,
        title: t.title,
        description: t.description,
        assigneeId: t.assignee_id,
        creatorId: t.creator_id,
        priority: t.priority,
        status: t.status,
        startDate: t.start_date,
        dueDate: t.due_date,
        subtasks: subtaskRows
          .filter((st) => st.task_id === t.id)
          .map((st) => ({ id: st.id, title: st.title, done: st.done })),
        comments: commentRows
          .filter((cm) => cm.task_id === t.id)
          .map((cm) => ({ id: cm.id, authorId: cm.author_id, body: cm.body, createdAt: cm.created_at })),
        createdAt: t.created_at,
      })),
      quotations: quoteRows.map((q) => ({
        id: q.id,
        number: q.number,
        clientId: q.client_id,
        projectId: q.project_id,
        issueDate: q.issue_date,
        validUntil: q.valid_until,
        items: quoteItemRows
          .filter((qi) => qi.quotation_id === q.id)
          .map((qi) => ({ id: qi.id, description: qi.description, quantity: qi.quantity, unitPrice: qi.unit_price })),
        discount: q.discount,
        taxRate: q.tax_rate,
        terms: q.terms,
        status: q.status,
      })),
      invoices: invoiceRows.map((i) => ({
        id: i.id,
        number: i.number,
        clientId: i.client_id,
        projectId: i.project_id,
        issueDate: i.issue_date,
        dueDate: i.due_date,
        items: invoiceItemRows
          .filter((ii) => ii.invoice_id === i.id)
          .map((ii) => ({ id: ii.id, description: ii.description, quantity: ii.quantity, unitPrice: ii.unit_price })),
        discount: i.discount,
        taxRate: i.tax_rate,
        terms: i.terms,
        status: i.status,
      })),
      payments: paymentRows.map((p) => ({
        id: p.id,
        invoiceId: p.invoice_id,
        clientId: p.client_id,
        amount: p.amount,
        date: p.date,
        method: p.method,
        reference: p.reference,
        receiptNumber: p.receipt_number,
        notes: p.notes,
        status: p.status,
        createdBy: p.created_by,
      })),
      income: incomeRows.map((r) => ({
        id: r.id,
        reference: r.reference,
        clientId: r.client_id,
        projectId: r.project_id,
        dateReceived: r.date_received,
        amount: r.amount,
        paymentMethod: r.payment_method,
        category: r.category,
        notes: r.notes,
        status: r.status,
        createdBy: r.created_by,
      })),
      expenses: expenseRows.map((e) => ({
        id: e.id,
        reference: e.reference,
        payee: e.payee,
        category: e.category,
        description: e.description,
        date: e.date,
        amount: e.amount,
        paymentMethod: e.payment_method,
        recurring: e.recurring,
        projectId: e.project_id,
        status: e.status,
        createdBy: e.created_by,
      })),
      documents: docRows
        .filter((d) => {
          if (d.visibility === 'CEO Only') return user.role === 'CEO';
          if (d.visibility === 'Finance & CEO') return canFinance;
          if (d.visibility === 'Managers') return user.role !== 'Team Member';
          return true;
        })
        .map((d) => ({
          id: d.id,
          fileName: d.file_name,
          fileType: d.file_type,
          sizeLabel: d.size_label,
          uploadedBy: d.uploaded_by,
          uploadDate: d.upload_date,
          entityType: d.entity_type,
          entityId: d.entity_id,
          entityLabel: d.entity_label,
          visibility: d.visibility,
          fileUrl: d.file_url ?? undefined,
        })),
      activityLog: activityRows.map((a) => ({
        id: a.id,
        actorId: a.actor_id,
        action: a.action,
        entityType: a.entity_type,
        entityId: a.entity_id,
        summary: a.summary,
        timestamp: a.timestamp,
      })),
      notifications: notifRows.map((n) => ({
        id: n.id,
        recipientId: n.recipient_id ?? user.id,
        type: n.type,
        title: n.title,
        message: n.message,
        createdAt: n.created_at,
        read: n.read,
        href: n.href,
      })),
      meetings: meetingRows.map((m) => ({
        id: m.id,
        title: m.title,
        date: m.date,
        time: m.time,
        attendeeIds: [],
        notes: m.notes,
      })),
      settings: s
        ? {
            companyName: String(s.company_name ?? 'Stack Fellows (Pvt.) Ltd.'),
            tagline: String(s.tagline ?? ''),
            email: String(s.email ?? ''),
            phone: String(s.phone ?? ''),
            address: String(s.address ?? ''),
            website: String(s.website ?? ''),
            taxId: String(s.tax_id ?? ''),
            defaultCurrency: (s.default_currency === 'USD' ? 'USD' : 'PKR') as 'PKR' | 'USD',
            defaultTaxRate: Number(s.default_tax_rate ?? 0),
            invoicePrefix: String(s.invoice_prefix ?? 'INV-2026-'),
            quotePrefix: String(s.quote_prefix ?? 'QT-2026-'),
            paymentInstructions: String(s.payment_instructions ?? ''),
          }
        : undefined,
    });
  } catch (err) {
    console.error('Workspace load error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json(
      { error: 'Failed to load workspace data from database.' },
      { status: 500 }
    );
  }
}
