import React, { createContext, useContext, useState } from 'react';
import {
  SEED_ACTIVITY_LOG,
  SEED_ATTENDANCE,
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
} from '@/data/seed';
import { generateId } from '@/lib/formatters';
import { calcInvoiceAmounts } from '@/lib/selectors';
import type {
  ActivityLog,
  AttendanceRecord,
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

interface MobileStoreValue {
  currentUser: TeamMember;
  activeRole: Role;
  switchRole: (role: Role) => void;

  team: TeamMember[];
  attendance: AttendanceRecord[];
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

  addClient: (data: Omit<Client, 'id' | 'createdAt' | 'lastActivityAt'>) => Client;
  updateClient: (id: string, patch: Partial<Client>) => void;
  archiveClient: (id: string) => void;
  addClientActivity: (clientId: string, type: ClientActivityType, summary: string) => void;
  updateClientLeadStage: (clientId: string, stage: LeadStage, status?: ClientStatus) => void;

  addProject: (data: Omit<Project, 'id' | 'reference'>) => Project;
  changeProjectStatus: (id: string, status: ProjectStatus) => void;
  addMilestone: (data: Omit<Milestone, 'id'>) => void;
  updateMilestoneStatus: (id: string, status: MilestoneStatus) => void;

  addTask: (data: Omit<Task, 'id' | 'subtasks' | 'comments'>) => Task;
  changeTaskStatus: (id: string, status: TaskStatus) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  addTaskComment: (taskId: string, body: string) => void;

  updateLeaveStatus: (id: string, status: LeaveStatus) => void;
  addLeaveRequest: (data: Omit<LeaveRequest, 'id' | 'status'>) => void;
  checkInToday: () => void;

  addExpense: (data: Omit<Expense, 'id' | 'reference'>) => Expense;
  updateExpenseStatus: (id: string, status: RecordStatus) => void;
  addIncome: (data: Omit<IncomeRecord, 'id' | 'reference'>) => IncomeRecord;
  addQuotation: (data: Omit<Quotation, 'id' | 'number'>) => Quotation;
  updateQuotationStatus: (id: string, status: QuoteStatus) => void;
  addInvoice: (data: Omit<Invoice, 'id' | 'number'>) => Invoice;
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  recordInvoicePayment: (
    invoiceId: string,
    payload: { amount: number; date: string; method: Payment['method']; reference: string }
  ) => Payment | null;

  addDocument: (data: Omit<DocumentRecord, 'id' | 'uploadDate' | 'uploadedBy'>) => void;
  addMeeting: (data: Omit<CalendarMeeting, 'id'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<CompanySettings>) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<MobileStoreValue | null>(null);

export function MobileStoreProvider({ children }: { children: React.ReactNode }) {
  const [team, setTeam] = useState<TeamMember[]>(SEED_TEAM);
  const [currentUserId, setCurrentUserId] = useState<string>('usr-1');
  const [roleOverride, setRoleOverride] = useState<Role | null>(null);

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(SEED_ATTENDANCE);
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

  const logActivity = (action: string, summary: string) => {
    setActivityLog((prev) => [
      { id: generateId('act'), actorId: currentUser.id, action, summary, timestamp: new Date().toISOString() },
      ...prev,
    ]);
  };

  const switchRole = (role: Role) => {
    const match = team.find((u) => u.role === role);
    if (match) {
      setCurrentUserId(match.id);
      setRoleOverride(null);
    } else {
      setRoleOverride(role);
    }
  };

  const addClient: MobileStoreValue['addClient'] = (data) => {
    const created: Client = { ...data, id: generateId('cli'), createdAt: '2026-12-05', lastActivityAt: '2026-12-05' };
    setClients((prev) => [created, ...prev]);
    logActivity('Client Created', `Added ${created.name}.`);
    return created;
  };

  const updateClient: MobileStoreValue['updateClient'] = (id, patch) => {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch, lastActivityAt: '2026-12-05' } : c)));
  };

  const archiveClient = (id: string) => {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'Archived' } : c)));
    logActivity('Client Archived', `Archived client ${id}.`);
  };

  const addClientActivity = (clientId: string, type: ClientActivityType, summary: string) => {
    setClientActivities((prev) => [
      { id: generateId('ca'), clientId, actorId: currentUser.id, type, summary, timestamp: new Date().toISOString() },
      ...prev,
    ]);
  };

  const updateClientLeadStage = (clientId: string, stage: LeadStage, status?: ClientStatus) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, leadStage: stage, status: status ?? c.status } : c))
    );
    addClientActivity(clientId, 'Status Change', `Lead stage moved to ${stage}.`);
  };

  const addProject: MobileStoreValue['addProject'] = (data) => {
    const nextNum = String(projects.length + 1).padStart(2, '0');
    const created: Project = { ...data, id: generateId('prj'), reference: `SF-PRJ-${nextNum}` };
    setProjects((prev) => [created, ...prev]);
    logActivity('Project Created', `Created ${created.name}.`);
    return created;
  };

  const changeProjectStatus = (id: string, status: ProjectStatus) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    logActivity('Project Updated', `Changed project ${id} to ${status}.`);
  };

  const addMilestone: MobileStoreValue['addMilestone'] = (data) => {
    setMilestones((prev) => [...prev, { ...data, id: generateId('ms') }]);
  };

  const updateMilestoneStatus = (id: string, status: MilestoneStatus) => {
    setMilestones((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  };

  const addTask: MobileStoreValue['addTask'] = (data) => {
    const created: Task = { ...data, id: generateId('tsk'), subtasks: [], comments: [] };
    setTasks((prev) => [created, ...prev]);
    logActivity('Task Created', `Created task "${created.title}".`);
    return created;
  };

  const changeTaskStatus = (id: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.map((st) => (st.id === subtaskId ? { ...st, done: !st.done } : st)) }
          : t
      )
    );
  };

  const addSubtask = (taskId: string, title: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, subtasks: [...t.subtasks, { id: generateId('st'), title, done: false }] } : t
      )
    );
  };

  const addTaskComment = (taskId: string, body: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              comments: [...t.comments, { id: generateId('cm'), authorId: currentUser.id, body, createdAt: new Date().toISOString() }],
            }
          : t
      )
    );
  };

  const updateLeaveStatus = (id: string, status: LeaveStatus) => {
    setLeaveRequests((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  const addLeaveRequest: MobileStoreValue['addLeaveRequest'] = (data) => {
    setLeaveRequests((prev) => [{ ...data, id: generateId('lv'), status: 'Pending' }, ...prev]);
  };

  const checkInToday = () => {
    const now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setAttendance((prev) =>
      prev.some((a) => a.userId === currentUser.id && a.date === '2026-12-05')
        ? prev.map((a) =>
            a.userId === currentUser.id && a.date === '2026-12-05'
              ? { ...a, checkIn: now, status: 'Present' }
              : a
          )
        : [{ id: generateId('att'), userId: currentUser.id, date: '2026-12-05', checkIn: now, checkOut: '—', status: 'Present' }, ...prev]
    );
  };

  const addExpense: MobileStoreValue['addExpense'] = (data) => {
    const created: Expense = { ...data, id: generateId('exp'), reference: `EXP-2026-0${expenses.length + 51}` };
    setExpenses((prev) => [created, ...prev]);
    logActivity('Expense Added', `${created.payee} — PKR ${created.amount.toLocaleString()}`);
    return created;
  };

  const updateExpenseStatus = (id: string, status: RecordStatus) => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  };

  const addIncome: MobileStoreValue['addIncome'] = (data) => {
    const created: IncomeRecord = { ...data, id: generateId('inc'), reference: `INC-2026-0${income.length + 20}` };
    setIncome((prev) => [created, ...prev]);
    logActivity('Income Recorded', `${created.reference} — PKR ${created.amount.toLocaleString()}`);
    return created;
  };

  const addQuotation: MobileStoreValue['addQuotation'] = (data) => {
    const created: Quotation = { ...data, id: generateId('qt'), number: `${settings.quotePrefix}00${quotations.length + 6}` };
    setQuotations((prev) => [created, ...prev]);
    return created;
  };

  const updateQuotationStatus = (id: string, status: QuoteStatus) => {
    setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
  };

  const addInvoice: MobileStoreValue['addInvoice'] = (data) => {
    const created: Invoice = { ...data, id: generateId('inv'), number: `${settings.invoicePrefix}00${invoices.length + 6}` };
    setInvoices((prev) => [created, ...prev]);
    return created;
  };

  const updateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  };

  const recordInvoicePayment: MobileStoreValue['recordInvoicePayment'] = (invoiceId, payload) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv) return null;
    const payment: Payment = {
      id: generateId('pay'),
      invoiceId,
      clientId: inv.clientId,
      amount: payload.amount,
      date: payload.date,
      method: payload.method,
      reference: payload.reference,
      receiptNumber: `RCP-2026-00${payments.length + 3}`,
      status: 'Confirmed',
    };
    const nextPayments = [payment, ...payments];
    setPayments(nextPayments);
    const { balanceDue } = calcInvoiceAmounts(inv, nextPayments);
    setInvoices((prev) =>
      prev.map((i) => (i.id === invoiceId ? { ...i, status: balanceDue <= 0 ? 'Paid' : 'Partially Paid' } : i))
    );
    logActivity('Payment Recorded', `Allocated PKR ${payload.amount.toLocaleString()} to ${inv.number}`);
    return payment;
  };

  const addDocument: MobileStoreValue['addDocument'] = (data) => {
    setDocuments((prev) => [
      { ...data, id: generateId('doc'), uploadDate: '2026-12-05', uploadedBy: currentUser.id },
      ...prev,
    ]);
  };

  const addMeeting: MobileStoreValue['addMeeting'] = (data) => {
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
  };

  const resetDemoData = () => {
    setTeam(SEED_TEAM);
    setAttendance(SEED_ATTENDANCE);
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
    <StoreContext.Provider
      value={{
        currentUser,
        activeRole,
        switchRole,
        team,
        attendance,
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
        changeProjectStatus,
        addMilestone,
        updateMilestoneStatus,
        addTask,
        changeTaskStatus,
        toggleSubtask,
        addSubtask,
        addTaskComment,
        updateLeaveStatus,
        addLeaveRequest,
        checkInToday,
        addExpense,
        updateExpenseStatus,
        addIncome,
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
    </StoreContext.Provider>
  );
}

export function useMobileStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useMobileStore must be used inside MobileStoreProvider');
  return ctx;
}
