'use client';

import React, { createContext, useContext, useState } from 'react';
import {
  SEED_ACTIVITY_LOG,
  SEED_CLIENTS,
  SEED_CLIENT_ACTIVITIES,
  SEED_DOCUMENTS,
  SEED_EXPENSES,
  SEED_INCOME,
  SEED_INVOICES,
  SEED_LEAVE_REQUESTS,
  SEED_MEETINGS,
  SEED_MILESTONES,
  SEED_NOTIFICATIONS,
  SEED_PAYMENTS,
  SEED_PROJECTS,
  SEED_QUOTATIONS,
  SEED_SETTINGS,
  SEED_TASKS,
  SEED_TEAM,
} from '@/data/dummy/seed';
import { calcInvoiceAmounts } from '@/lib/selectors';
import { generateId } from '@/lib/utils';
import type {
  ActivityLog,
  CalendarMeeting,
  Client,
  ClientActivity,
  ClientActivityType,
  ClientStatus,
  CompanySettings,
  DocumentRecord,
  Expense,
  IncomeRecord,
  Invoice,
  InvoiceStatus,
  LeadStage,
  LeaveRequest,
  LeaveStatus,
  Milestone,
  MilestoneStatus,
  NotificationItem,
  Payment,
  Project,
  ProjectStatus,
  Quotation,
  QuoteStatus,
  RecordStatus,
  Role,
  Task,
  TaskStatus,
  TeamMember,
} from '@/types/os';

interface OSStoreValue {
  currentUser: TeamMember;
  activeRole: Role;
  switchUser: (userId: string) => void;
  switchRole: (role: Role) => void;

  team: TeamMember[];
  leaveRequests: LeaveRequest[];
  clients: Client[];
  clientActivities: ClientActivity[];
  projects: Project[];
  milestones: Milestone[];
  tasks: Task[];
  quotations: Quotation[];
  invoices: Invoice[];
  payments: Payment[];
  income: IncomeRecord[];
  expenses: Expense[];
  documents: DocumentRecord[];
  activityLog: ActivityLog[];
  notifications: NotificationItem[];
  meetings: CalendarMeeting[];
  settings: CompanySettings;

  // Client actions
  addClient: (data: Omit<Client, 'id' | 'createdAt' | 'lastActivityAt'>) => Client;
  updateClient: (id: string, patch: Partial<Client>) => void;
  archiveClient: (id: string) => void;
  addClientActivity: (clientId: string, type: ClientActivityType, summary: string) => void;
  updateClientLeadStage: (clientId: string, stage: LeadStage, status?: ClientStatus) => void;

  // Project actions
  addProject: (data: Omit<Project, 'id' | 'reference' | 'createdAt' | 'updatedAt'>) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  changeProjectStatus: (id: string, status: ProjectStatus) => void;
  addMilestone: (data: Omit<Milestone, 'id'>) => void;
  updateMilestoneStatus: (id: string, status: MilestoneStatus) => void;

  // Task actions
  addTask: (data: Omit<Task, 'id' | 'createdAt' | 'subtasks' | 'comments'>) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  changeTaskStatus: (id: string, status: TaskStatus) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  addTaskComment: (taskId: string, body: string) => void;

  // Team & HR actions
  addTeamMember: (data: Omit<TeamMember, 'id'>) => TeamMember;
  updateLeaveStatus: (leaveId: string, status: LeaveStatus) => void;
  addLeaveRequest: (data: Omit<LeaveRequest, 'id' | 'status'>) => void;

  // Finance & Billing actions
  addExpense: (data: Omit<Expense, 'id' | 'reference' | 'createdBy'>) => Expense;
  updateExpenseStatus: (id: string, status: RecordStatus) => void;
  addIncome: (data: Omit<IncomeRecord, 'id' | 'reference' | 'createdBy'>) => IncomeRecord;
  updateIncomeStatus: (id: string, status: RecordStatus) => void;
  addQuotation: (data: Omit<Quotation, 'id' | 'number'>) => Quotation;
  updateQuotationStatus: (id: string, status: QuoteStatus) => void;
  addInvoice: (data: Omit<Invoice, 'id' | 'number'>) => Invoice;
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  recordInvoicePayment: (
    invoiceId: string,
    payload: { amount: number; date: string; method: Payment['method']; reference: string; notes?: string }
  ) => Payment | null;

  // Documents, Calendar, Notifications, Settings
  addDocument: (data: Omit<DocumentRecord, 'id' | 'uploadDate' | 'uploadedBy'>) => void;
  addMeeting: (data: Omit<CalendarMeeting, 'id'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<CompanySettings>) => void;
  resetDemoData: () => void;
}

const OSStoreContext = createContext<OSStoreValue | null>(null);

export function OSStoreProvider({ children }: { children: React.ReactNode }) {
  const [team, setTeam] = useState<TeamMember[]>(SEED_TEAM);
  const [currentUserId, setCurrentUserId] = useState<string>('usr-1');
  const [roleOverride, setRoleOverride] = useState<Role | null>(null);

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(SEED_LEAVE_REQUESTS);
  const [clients, setClients] = useState<Client[]>(SEED_CLIENTS);
  const [clientActivities, setClientActivities] = useState<ClientActivity[]>(SEED_CLIENT_ACTIVITIES);
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS);
  const [milestones, setMilestones] = useState<Milestone[]>(SEED_MILESTONES);
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [quotations, setQuotations] = useState<Quotation[]>(SEED_QUOTATIONS);
  const [invoices, setInvoices] = useState<Invoice[]>(SEED_INVOICES);
  const [payments, setPayments] = useState<Payment[]>(SEED_PAYMENTS);
  const [income, setIncome] = useState<IncomeRecord[]>(SEED_INCOME);
  const [expenses, setExpenses] = useState<Expense[]>(SEED_EXPENSES);
  const [documents, setDocuments] = useState<DocumentRecord[]>(SEED_DOCUMENTS);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>(SEED_ACTIVITY_LOG);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [meetings, setMeetings] = useState<CalendarMeeting[]>(SEED_MEETINGS);
  const [settings, setSettings] = useState<CompanySettings>(SEED_SETTINGS);

  const currentUser = team.find((u) => u.id === currentUserId) ?? team[0];
  const activeRole: Role = roleOverride ?? currentUser.role;

  const logActivity = (action: string, entityType: string, entityId: string, summary: string) => {
    const entry: ActivityLog = {
      id: generateId('act'),
      actorId: currentUser.id,
      action,
      entityType,
      entityId,
      summary,
      timestamp: new Date().toISOString(),
    };
    setActivityLog((prev) => [entry, ...prev]);
  };

  const switchUser = (userId: string) => {
    setCurrentUserId(userId);
    setRoleOverride(null);
  };

  const switchRole = (role: Role) => {
    const matchingUser = team.find((u) => u.role === role);
    if (matchingUser) {
      setCurrentUserId(matchingUser.id);
      setRoleOverride(null);
    } else {
      setRoleOverride(role);
    }
  };

  const addClient: OSStoreValue['addClient'] = (data) => {
    const today = '2026-12-05';
    const created: Client = {
      ...data,
      id: generateId('cli'),
      createdAt: today,
      lastActivityAt: today,
    };
    setClients((prev) => [created, ...prev]);
    logActivity('Client Created', 'Client', created.id, `Added client ${created.name}.`);
    return created;
  };

  const updateClient: OSStoreValue['updateClient'] = (id, patch) => {
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch, lastActivityAt: '2026-12-05' } : c))
    );
    logActivity('Client Updated', 'Client', id, `Updated client profile (${id}).`);
  };

  const archiveClient = (id: string) => {
    const target = clients.find((c) => c.id === id);
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'Archived' } : c)));
    logActivity('Client Archived', 'Client', id, `Archived client ${target?.name ?? id}.`);
  };

  const addClientActivity = (clientId: string, type: ClientActivityType, summary: string) => {
    const entry: ClientActivity = {
      id: generateId('ca'),
      clientId,
      actorId: currentUser.id,
      type,
      summary,
      timestamp: new Date().toISOString(),
    };
    setClientActivities((prev) => [entry, ...prev]);
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, lastActivityAt: '2026-12-05' } : c))
    );
  };

  const updateClientLeadStage = (clientId: string, stage: LeadStage, status?: ClientStatus) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? { ...c, leadStage: stage, status: status ?? c.status, lastActivityAt: '2026-12-05' }
          : c
      )
    );
    addClientActivity(clientId, 'Status Change', `Lead stage moved to ${stage}.`);
    logActivity('Lead Stage Updated', 'Client', clientId, `Moved lead stage to ${stage}.`);
  };

  const addProject: OSStoreValue['addProject'] = (data) => {
    const today = '2026-12-05';
    const nextNum = String(projects.length + 1).padStart(2, '0');
    const created: Project = {
      ...data,
      id: generateId('prj'),
      reference: `SF-PRJ-${nextNum}`,
      createdAt: today,
      updatedAt: today,
    };
    setProjects((prev) => [created, ...prev]);
    logActivity('Project Created', 'Project', created.id, `Created project ${created.name}.`);
    return created;
  };

  const updateProject: OSStoreValue['updateProject'] = (id, patch) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: '2026-12-05' } : p))
    );
  };

  const changeProjectStatus = (id: string, status: ProjectStatus) => {
    const target = projects.find((p) => p.id === id);
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status,
              deliveryDate: status === 'Delivered' ? '2026-12-05' : p.deliveryDate,
              updatedAt: '2026-12-05',
            }
          : p
      )
    );
    logActivity(
      'Project Status Changed',
      'Project',
      id,
      `Changed ${target?.name ?? id} status to ${status}.`
    );
  };

  const addMilestone: OSStoreValue['addMilestone'] = (data) => {
    const created: Milestone = { ...data, id: generateId('ms') };
    setMilestones((prev) => [...prev, created]);
    logActivity('Milestone Added', 'Project', data.projectId, `Added milestone "${data.title}".`);
  };

  const updateMilestoneStatus = (id: string, status: MilestoneStatus) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status,
              completionDate: status === 'Completed' ? '2026-12-05' : undefined,
            }
          : m
      )
    );
  };

  const addTask: OSStoreValue['addTask'] = (data) => {
    const created: Task = {
      ...data,
      id: generateId('tsk'),
      subtasks: [],
      comments: [],
      createdAt: '2026-12-05',
    };
    setTasks((prev) => [created, ...prev]);
    logActivity('Task Created', 'Task', created.id, `Created task "${created.title}".`);
    return created;
  };

  const updateTask: OSStoreValue['updateTask'] = (id, patch) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const changeTaskStatus = (id: string, status: TaskStatus) => {
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    logActivity(
      'Task Status Updated',
      'Task',
      id,
      `Moved task "${target?.title ?? id}" to ${status}.`
    );
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, done: !st.done } : st
              ),
            }
          : t
      )
    );
  };

  const addSubtask = (taskId: string, title: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: [...t.subtasks, { id: generateId('st'), title, done: false }] }
          : t
      )
    );
  };

  const addTaskComment = (taskId: string, body: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              comments: [
                ...t.comments,
                {
                  id: generateId('cm'),
                  authorId: currentUser.id,
                  body,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : t
      )
    );
  };

  const addTeamMember: OSStoreValue['addTeamMember'] = (data) => {
    const created: TeamMember = { ...data, id: generateId('usr') };
    setTeam((prev) => [...prev, created]);
    logActivity('Team Member Added', 'User', created.id, `Added ${created.name} (${created.jobTitle}).`);
    return created;
  };

  const updateLeaveStatus = (leaveId: string, status: LeaveStatus) => {
    setLeaveRequests((prev) => prev.map((l) => (l.id === leaveId ? { ...l, status } : l)));
    logActivity('Leave Updated', 'Leave', leaveId, `Marked leave request ${leaveId} as ${status}.`);
  };

  const addLeaveRequest: OSStoreValue['addLeaveRequest'] = (data) => {
    setLeaveRequests((prev) => [{ ...data, id: generateId('lv'), status: 'Pending' }, ...prev]);
  };

  const addExpense: OSStoreValue['addExpense'] = (data) => {
    const nextNum = String(expenses.length + 41).padStart(3, '0');
    const created: Expense = {
      ...data,
      id: generateId('exp'),
      reference: `EXP-2026-${nextNum}`,
      createdBy: currentUser.id,
    };
    setExpenses((prev) => [created, ...prev]);
    logActivity(
      'Expense Added',
      'Expense',
      created.id,
      `Recorded ${created.category} expense (${created.payee}) — PKR ${created.amount.toLocaleString()}.`
    );
    return created;
  };

  const updateExpenseStatus = (id: string, status: RecordStatus) => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    logActivity('Expense Status Updated', 'Expense', id, `Changed expense ${id} status to ${status}.`);
  };

  const addIncome: OSStoreValue['addIncome'] = (data) => {
    const nextNum = String(income.length + 11).padStart(3, '0');
    const created: IncomeRecord = {
      ...data,
      id: generateId('inc'),
      reference: `INC-2026-${nextNum}`,
      createdBy: currentUser.id,
    };
    setIncome((prev) => [created, ...prev]);
    logActivity(
      'Income Recorded',
      'Income',
      created.id,
      `Recorded income ${created.reference} — PKR ${created.amount.toLocaleString()}.`
    );
    return created;
  };

  const updateIncomeStatus = (id: string, status: RecordStatus) => {
    setIncome((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const addQuotation: OSStoreValue['addQuotation'] = (data) => {
    const nextNum = String(quotations.length + 1).padStart(3, '0');
    const created: Quotation = {
      ...data,
      id: generateId('qt'),
      number: `${settings.quotePrefix}${nextNum}`,
    };
    setQuotations((prev) => [created, ...prev]);
    logActivity('Quotation Created', 'Quotation', created.id, `Created quotation ${created.number}.`);
    return created;
  };

  const updateQuotationStatus = (id: string, status: QuoteStatus) => {
    setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
  };

  const addInvoice: OSStoreValue['addInvoice'] = (data) => {
    const nextNum = String(invoices.length + 1).padStart(3, '0');
    const created: Invoice = {
      ...data,
      id: generateId('inv'),
      number: `${settings.invoicePrefix}${nextNum}`,
    };
    setInvoices((prev) => [created, ...prev]);
    logActivity('Invoice Created', 'Invoice', created.id, `Created invoice ${created.number}.`);
    return created;
  };

  const updateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setInvoices((prev) => prev.map((inv) => (inv.id === id ? { ...inv, status } : inv)));
    logActivity('Invoice Updated', 'Invoice', id, `Updated invoice ${id} status to ${status}.`);
  };

  const recordInvoicePayment: OSStoreValue['recordInvoicePayment'] = (invoiceId, payload) => {
    const invoice = invoices.find((i) => i.id === invoiceId);
    if (!invoice) return null;

    const nextNum = String(payments.length + 1).padStart(3, '0');
    const payment: Payment = {
      id: generateId('pay'),
      invoiceId,
      clientId: invoice.clientId,
      amount: payload.amount,
      date: payload.date,
      method: payload.method,
      reference: payload.reference,
      receiptNumber: `RCP-2026-${nextNum}`,
      notes: payload.notes,
      status: 'Confirmed',
      createdBy: currentUser.id,
    };

    const nextPayments = [payment, ...payments];
    setPayments(nextPayments);

    const { balanceDue } = calcInvoiceAmounts(invoice, nextPayments);
    const nextStatus: InvoiceStatus = balanceDue <= 0 ? 'Paid' : 'Partially Paid';
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: nextStatus } : inv))
    );

    // Also record corresponding income entry
    const incNum = String(income.length + 11).padStart(3, '0');
    const incEntry: IncomeRecord = {
      id: generateId('inc'),
      reference: `INC-2026-${incNum}`,
      clientId: invoice.clientId,
      projectId: invoice.projectId,
      dateReceived: payload.date,
      amount: payload.amount,
      paymentMethod: payload.method,
      category: 'Project Milestone',
      notes: `Payment allocated to ${invoice.number} (${payment.receiptNumber})`,
      status: 'Confirmed',
      createdBy: currentUser.id,
    };
    setIncome((prev) => [incEntry, ...prev]);

    logActivity(
      'Payment Recorded',
      'Payment',
      payment.id,
      `Allocated PKR ${payload.amount.toLocaleString()} to ${invoice.number} (${payment.receiptNumber}).`
    );
    return payment;
  };

  const addDocument: OSStoreValue['addDocument'] = (data) => {
    const created: DocumentRecord = {
      ...data,
      id: generateId('doc'),
      uploadDate: '2026-12-05',
      uploadedBy: currentUser.id,
    };
    setDocuments((prev) => [created, ...prev]);
    logActivity('Document Added', 'Document', created.id, `Added file ${created.fileName}.`);
  };

  const addMeeting: OSStoreValue['addMeeting'] = (data) => {
    setMeetings((prev) => [...prev, { ...data, id: generateId('mtg') }]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateSettings = (patch: Partial<CompanySettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    logActivity('Settings Updated', 'Settings', 'company', 'Updated company workspace settings.');
  };

  const resetDemoData = () => {
    setTeam(SEED_TEAM);
    setLeaveRequests(SEED_LEAVE_REQUESTS);
    setClients(SEED_CLIENTS);
    setClientActivities(SEED_CLIENT_ACTIVITIES);
    setProjects(SEED_PROJECTS);
    setMilestones(SEED_MILESTONES);
    setTasks(SEED_TASKS);
    setQuotations(SEED_QUOTATIONS);
    setInvoices(SEED_INVOICES);
    setPayments(SEED_PAYMENTS);
    setIncome(SEED_INCOME);
    setExpenses(SEED_EXPENSES);
    setDocuments(SEED_DOCUMENTS);
    setActivityLog(SEED_ACTIVITY_LOG);
    setNotifications(SEED_NOTIFICATIONS);
    setMeetings(SEED_MEETINGS);
    setSettings(SEED_SETTINGS);
  };

  return (
    <OSStoreContext.Provider
      value={{
        currentUser,
        activeRole,
        switchUser,
        switchRole,
        team,
        leaveRequests,
        clients,
        clientActivities,
        projects,
        milestones,
        tasks,
        quotations,
        invoices,
        payments,
        income,
        expenses,
        documents,
        activityLog,
        notifications,
        meetings,
        settings,
        addClient,
        updateClient,
        archiveClient,
        addClientActivity,
        updateClientLeadStage,
        addProject,
        updateProject,
        changeProjectStatus,
        addMilestone,
        updateMilestoneStatus,
        addTask,
        updateTask,
        changeTaskStatus,
        toggleSubtask,
        addSubtask,
        addTaskComment,
        addTeamMember,
        updateLeaveStatus,
        addLeaveRequest,
        addExpense,
        updateExpenseStatus,
        addIncome,
        updateIncomeStatus,
        addQuotation,
        updateQuotationStatus,
        addInvoice,
        updateInvoiceStatus,
        recordInvoicePayment,
        addDocument,
        addMeeting,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </OSStoreContext.Provider>
  );
}

export function useOSStore() {
  const ctx = useContext(OSStoreContext);
  if (!ctx) {
    throw new Error('useOSStore must be used within OSStoreProvider');
  }
  return ctx;
}
