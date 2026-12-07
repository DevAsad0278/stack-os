'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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

const DEFAULT_SETTINGS: CompanySettings = {
  companyName: 'Stack Fellows (Pvt.) Ltd.',
  tagline: 'Software Engineering & Digital Product Studio',
  email: 'ceo@stackfellows.com',
  phone: '',
  address: '',
  website: '',
  taxId: '',
  defaultCurrency: 'PKR',
  defaultTaxRate: 0,
  invoicePrefix: 'INV-2026-',
  quotePrefix: 'QT-2026-',
  paymentInstructions: '',
};

const EMPTY_USER: TeamMember = {
  id: '',
  name: '',
  email: '',
  jobTitle: '',
  department: 'Management',
  role: 'Team Member',
  joinDate: '',
  employmentStatus: 'Active',
  avatarInitials: 'SF',
  monthlySalaryPkr: 0,
  leaveBalanceDays: 0,
  attendanceRate: 100,
};

interface OSStoreValue {
  loading: boolean;
  authenticated: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;

  currentUser: TeamMember;
  activeRole: Role;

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

  addClient: (data: Omit<Client, 'id' | 'createdAt' | 'lastActivityAt'>) => Client;
  updateClient: (id: string, patch: Partial<Client>) => void;
  archiveClient: (id: string) => void;
  addClientActivity: (clientId: string, type: ClientActivityType, summary: string) => void;
  updateClientLeadStage: (clientId: string, stage: LeadStage, status?: ClientStatus) => void;

  addProject: (data: Omit<Project, 'id' | 'reference' | 'createdAt' | 'updatedAt'>) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  changeProjectStatus: (id: string, status: ProjectStatus) => void;
  addMilestone: (data: Omit<Milestone, 'id'>) => void;
  updateMilestoneStatus: (id: string, status: MilestoneStatus) => void;

  addTask: (data: Omit<Task, 'id' | 'createdAt' | 'subtasks' | 'comments'>) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  changeTaskStatus: (id: string, status: TaskStatus) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  addTaskComment: (taskId: string, body: string) => void;

  addTeamMember: (data: Omit<TeamMember, 'id'> & { password?: string }) => TeamMember;
  updateTeamMember: (id: string, patch: Partial<TeamMember>) => void;
  updateLeaveStatus: (leaveId: string, status: LeaveStatus) => void;
  addLeaveRequest: (data: Omit<LeaveRequest, 'id' | 'status'>) => void;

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

  addDocument: (data: Omit<DocumentRecord, 'id' | 'uploadDate' | 'uploadedBy'>) => void;
  addMeeting: (data: Omit<CalendarMeeting, 'id'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<CompanySettings>) => void;
}

const OSStoreContext = createContext<OSStoreValue | null>(null);

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
  });
  return res;
}

export function OSStoreProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<TeamMember>(EMPTY_USER);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientActivities, setClientActivities] = useState<ClientActivity[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [income, setIncome] = useState<IncomeRecord[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [meetings, setMeetings] = useState<CalendarMeeting[]>([]);
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_SETTINGS);

  const syncWorkspace = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const res = await fetch('/api/workspace', { cache: 'no-store' });
      if (res.status === 401) {
        setAuthenticated(false);
        setCurrentUser(EMPTY_USER);
        if (!silent) setLoading(false);
        return;
      }
      if (!res.ok) {
        if (!silent) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error || 'Failed to load workspace.');
        }
        return;
      }
      const data = await res.json();
      setAuthenticated(true);
      setCurrentUser({
        ...EMPTY_USER,
        ...data.user,
      });
      setTeam(data.team ?? []);
      setLeaveRequests(data.leaveRequests ?? []);
      setClients(data.clients ?? []);
      setClientActivities(data.clientActivities ?? []);
      setProjects(data.projects ?? []);
      setMilestones(data.milestones ?? []);
      setTasks(data.tasks ?? []);
      setQuotations(data.quotations ?? []);
      setInvoices(data.invoices ?? []);
      setPayments(data.payments ?? []);
      setIncome(data.income ?? []);
      setExpenses(data.expenses ?? []);
      setDocuments(data.documents ?? []);
      setActivityLog(data.activityLog ?? []);
      setNotifications(data.notifications ?? []);
      setMeetings(data.meetings ?? []);
      if (data.settings) setSettings(data.settings);
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : 'Unable to reach server.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await syncWorkspace(false);
  }, [syncWorkspace]);

  useEffect(() => {
    syncWorkspace(false);
  }, [syncWorkspace]);

  // Real-time background sync on focus, visibility, and 15s interval
  useEffect(() => {
    if (!authenticated) return;
    const onFocus = () => {
      syncWorkspace(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncWorkspace(true);
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') syncWorkspace(true);
    }, 15_000);

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(timer);
    };
  }, [authenticated, syncWorkspace]);

  const logout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setAuthenticated(false);
    setCurrentUser(EMPTY_USER);
    setTeam([]);
    setClients([]);
    setProjects([]);
    setTasks([]);
  };

  const syncAfter = (promise: Promise<Response>) => {
    promise
      .then(async (res) => {
        if (!res.ok) {
          const b = (await res.json().catch(() => ({}))) as { error?: string };
          setError(b.error || 'Operation failed.');
        } else {
          await refresh();
        }
      })
      .catch(() => setError('Network error while saving changes.'));
  };

  const addClient: OSStoreValue['addClient'] = (data) => {
    const temp: Client = { ...data, id: generateId('cli'), createdAt: '2026-12-06', lastActivityAt: '2026-12-06' };
    setClients((prev) => [temp, ...prev]);
    syncAfter(apiFetch('/api/clients', { method: 'POST', body: JSON.stringify(data) }));
    return temp;
  };

  const updateClient: OSStoreValue['updateClient'] = (id, patch) => {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    syncAfter(apiFetch(`/api/clients/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }));
  };

  const archiveClient = (id: string) => {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'Archived' } : c)));
    syncAfter(apiFetch(`/api/clients/${id}`, { method: 'PATCH', body: JSON.stringify({ status: 'Archived' }) }));
  };

  const addClientActivity = (clientId: string, type: ClientActivityType, summary: string) => {
    syncAfter(
      apiFetch(`/api/clients/${clientId}`, {
        method: 'PATCH',
        body: JSON.stringify({ activity: { type, summary } }),
      })
    );
  };

  const updateClientLeadStage = (clientId: string, stage: LeadStage, status?: ClientStatus) => {
    syncAfter(
      apiFetch(`/api/clients/${clientId}`, {
        method: 'PATCH',
        body: JSON.stringify({ leadStage: stage, status }),
      })
    );
  };

  const addProject: OSStoreValue['addProject'] = (data) => {
    const temp: Project = { ...data, id: generateId('prj'), reference: 'SF-PRJ-...', createdAt: '2026-12-06', updatedAt: '2026-12-06' };
    setProjects((prev) => [temp, ...prev]);
    syncAfter(apiFetch('/api/projects', { method: 'POST', body: JSON.stringify(data) }));
    return temp;
  };

  const updateProject: OSStoreValue['updateProject'] = (id, patch) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    syncAfter(apiFetch(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }));
  };

  const changeProjectStatus = (id: string, status: ProjectStatus) => {
    syncAfter(apiFetch(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }));
  };

  const addMilestone: OSStoreValue['addMilestone'] = (data) => {
    syncAfter(
      apiFetch(`/api/projects/${data.projectId}`, {
        method: 'PATCH',
        body: JSON.stringify({ milestone: data }),
      })
    );
  };

  const updateMilestoneStatus = (id: string, status: MilestoneStatus) => {
    const ms = milestones.find((m) => m.id === id);
    if (!ms) return;
    syncAfter(
      apiFetch(`/api/projects/${ms.projectId}`, {
        method: 'PATCH',
        body: JSON.stringify({ milestoneUpdate: { milestoneId: id, status } }),
      })
    );
  };

  const addTask: OSStoreValue['addTask'] = (data) => {
    const temp: Task = { ...data, id: generateId('tsk'), subtasks: [], comments: [], createdAt: '2026-12-06' };
    setTasks((prev) => [temp, ...prev]);
    syncAfter(apiFetch('/api/tasks', { method: 'POST', body: JSON.stringify(data) }));
    return temp;
  };

  const updateTask: OSStoreValue['updateTask'] = (id, patch) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    syncAfter(apiFetch(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }));
  };

  const changeTaskStatus = (id: string, status: TaskStatus) => {
    syncAfter(apiFetch(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }));
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    syncAfter(apiFetch(`/api/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ toggleSubtaskId: subtaskId }) }));
  };

  const addSubtask = (taskId: string, title: string) => {
    syncAfter(apiFetch(`/api/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ addSubtask: title }) }));
  };

  const addTaskComment = (taskId: string, body: string) => {
    syncAfter(apiFetch(`/api/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ addComment: body }) }));
  };

  const addTeamMember: OSStoreValue['addTeamMember'] = (data) => {
    const temp: TeamMember = { ...data, id: generateId('usr') };
    syncAfter(
      apiFetch('/api/team', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          password: data.password || crypto.randomUUID(),
        }),
      })
    );
    return temp;
  };

  const updateTeamMember: OSStoreValue['updateTeamMember'] = (id, patch) => {
    setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    if (currentUser.id === id) {
      setCurrentUser((prev) => ({ ...prev, ...patch }));
    }
    syncAfter(apiFetch(`/api/team/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }));
  };

  const updateLeaveStatus = (leaveId: string, status: LeaveStatus) => {
    syncAfter(apiFetch('/api/leave', { method: 'PATCH', body: JSON.stringify({ id: leaveId, status }) }));
  };

  const addLeaveRequest: OSStoreValue['addLeaveRequest'] = (data) => {
    syncAfter(apiFetch('/api/leave', { method: 'POST', body: JSON.stringify(data) }));
  };

  const addExpense: OSStoreValue['addExpense'] = (data) => {
    const temp: Expense = { ...data, id: generateId('exp'), reference: 'EXP-...', createdBy: currentUser.id };
    syncAfter(apiFetch('/api/finance/expenses', { method: 'POST', body: JSON.stringify(data) }));
    return temp;
  };

  const updateExpenseStatus = (id: string, status: RecordStatus) => {
    syncAfter(apiFetch('/api/finance/expenses', { method: 'PATCH', body: JSON.stringify({ id, status }) }));
  };

  const addIncome: OSStoreValue['addIncome'] = (data) => {
    const temp: IncomeRecord = { ...data, id: generateId('inc'), reference: 'INC-...', createdBy: currentUser.id };
    syncAfter(apiFetch('/api/finance/income', { method: 'POST', body: JSON.stringify(data) }));
    return temp;
  };

  const updateIncomeStatus = (id: string, status: RecordStatus) => {
    syncAfter(apiFetch('/api/finance/income', { method: 'PATCH', body: JSON.stringify({ id, status }) }));
  };

  const addQuotation: OSStoreValue['addQuotation'] = (data) => {
    const temp: Quotation = { ...data, id: generateId('qt'), number: 'QT-...' };
    syncAfter(apiFetch('/api/quotations', { method: 'POST', body: JSON.stringify(data) }));
    return temp;
  };

  const updateQuotationStatus = (id: string, status: QuoteStatus) => {
    syncAfter(apiFetch('/api/quotations', { method: 'PATCH', body: JSON.stringify({ id, status }) }));
  };

  const addInvoice: OSStoreValue['addInvoice'] = (data) => {
    const temp: Invoice = { ...data, id: generateId('inv'), number: 'INV-...' };
    syncAfter(apiFetch('/api/invoices', { method: 'POST', body: JSON.stringify(data) }));
    return temp;
  };

  const updateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    syncAfter(apiFetch('/api/invoices', { method: 'PATCH', body: JSON.stringify({ id, status }) }));
  };

  const recordInvoicePayment: OSStoreValue['recordInvoicePayment'] = (invoiceId, payload) => {
    const temp: Payment = {
      id: generateId('pay'),
      invoiceId,
      clientId: '',
      amount: payload.amount,
      date: payload.date,
      method: payload.method,
      reference: payload.reference,
      receiptNumber: 'RCP-...',
      notes: payload.notes,
      status: 'Confirmed',
      createdBy: currentUser.id,
    };
    syncAfter(
      apiFetch(`/api/invoices/${invoiceId}/payments`, { method: 'POST', body: JSON.stringify(payload) })
    );
    return temp;
  };

  const addDocument: OSStoreValue['addDocument'] = (data) => {
    syncAfter(apiFetch('/api/documents', { method: 'POST', body: JSON.stringify(data) }));
  };

  const addMeeting: OSStoreValue['addMeeting'] = (data) => {
    syncAfter(apiFetch('/api/calendar', { method: 'POST', body: JSON.stringify(data) }));
  };

  const markNotificationRead = (id: string) => {
    syncAfter(apiFetch('/api/notifications', { method: 'PATCH', body: JSON.stringify({ id }) }));
  };

  const markAllNotificationsRead = () => {
    syncAfter(apiFetch('/api/notifications', { method: 'PATCH', body: JSON.stringify({ all: true }) }));
  };

  const updateSettings = (patch: Partial<CompanySettings>) => {
    syncAfter(apiFetch('/api/settings', { method: 'PATCH', body: JSON.stringify(patch) }));
  };

  return (
    <OSStoreContext.Provider
      value={{
        loading,
        authenticated,
        error,
        refresh,
        logout,
        currentUser,
        activeRole: currentUser.role,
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
        updateTeamMember,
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
      }}
    >
      {children}
    </OSStoreContext.Provider>
  );
}

export function useOSStore() {
  const ctx = useContext(OSStoreContext);
  if (!ctx) throw new Error('useOSStore must be used within OSStoreProvider');
  return ctx;
}
