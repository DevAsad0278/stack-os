export type Role = 'CEO' | 'Project Manager' | 'Team Member' | 'Finance Manager';

export type Department = 'Development' | 'Design' | 'Marketing' | 'Management' | 'Finance';

export type EmploymentStatus = 'Active' | 'On Leave' | 'Inactive' | 'Internship';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone?: string;
  jobTitle: string;
  department: Department;
  role: Role;
  joinDate: string;
  employmentStatus: EmploymentStatus;
  avatarInitials: string;
  avatarUrl?: string;
  managerId?: string;
  monthlySalaryPkr: number; // Restricted to CEO & authorized Finance
  leaveBalanceDays: number;
  attendanceRate: number;
}

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface LeaveRequest {
  id: string;
  userId: string;
  type: 'Annual' | 'Sick' | 'Casual';
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
}

export type ClientStatus = 'Lead' | 'Prospect' | 'Active' | 'Inactive' | 'Archived';
export type LeadStage = 'New Lead' | 'Contacted' | 'Qualified' | 'Proposal Sent' | 'Won' | 'Lost';
export type LeadSource = 'Referral' | 'LinkedIn' | 'Website' | 'Upwork' | 'Outbound' | 'Event';
export type ClientType = 'Retainer' | 'Project-Based' | 'Enterprise' | 'Startup';

export interface Client {
  id: string;
  name: string;
  company: string;
  contactPerson: string;
  email: string;
  phone: string;
  whatsapp: string;
  country: string;
  address: string;
  website?: string;
  leadSource: LeadSource;
  clientType: ClientType;
  ownerId: string;
  status: ClientStatus;
  leadStage: LeadStage;
  createdAt: string;
  lastActivityAt: string;
  notes: string;
}

export type ClientActivityType = 'Call' | 'Meeting' | 'Email' | 'Note' | 'Status Change';

export interface ClientActivity {
  id: string;
  clientId: string;
  actorId: string;
  type: ClientActivityType;
  summary: string;
  timestamp: string;
}

export type ProjectStatus =
  | 'Planning'
  | 'In Progress'
  | 'Review'
  | 'Completed'
  | 'Delivered'
  | 'On Hold'
  | 'Cancelled';

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Project {
  id: string;
  reference: string;
  name: string;
  clientId: string;
  description: string;
  projectType: string;
  budget: number;
  startDate: string;
  targetDeadline: string;
  deliveryDate?: string;
  handoverNotes?: string;
  deliverableUrl?: string;
  managerId: string;
  memberIds: string[];
  priority: Priority;
  status: ProjectStatus;
  archived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MilestoneStatus = 'Pending' | 'In Progress' | 'Completed';

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  description: string;
  dueDate: string;
  ownerId: string;
  status: MilestoneStatus;
  completionDate?: string;
}

export type TaskStatus = 'To Do' | 'In Progress' | 'In Review' | 'Blocked' | 'Done';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskComment {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId?: string;
  clientId?: string;
  title: string;
  description: string;
  assigneeId: string;
  creatorId: string;
  priority: Priority;
  status: TaskStatus;
  startDate: string;
  dueDate: string;
  estimatedHours?: number;
  actualHours?: number;
  subtasks: Subtask[];
  comments: TaskComment[];
  createdAt: string;
}

export interface TimeEntry {
  id: string;
  taskId: string;
  userId: string;
  date: string;
  durationMinutes: number;
  notes?: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export type QuoteStatus = 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';

export interface Quotation {
  id: string;
  number: string;
  clientId: string;
  projectId?: string;
  issueDate: string;
  validUntil: string;
  items: LineItem[];
  discount: number;
  taxRate: number;
  terms: string;
  status: QuoteStatus;
}

export type InvoiceStatus = 'Draft' | 'Issued' | 'Partially Paid' | 'Paid' | 'Overdue' | 'Void';

export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  projectId?: string;
  issueDate: string;
  dueDate: string;
  items: LineItem[];
  discount: number;
  taxRate: number;
  terms: string;
  status: InvoiceStatus;
}

export type PaymentMethod = 'Bank Transfer' | 'JazzCash' | 'Easypaisa' | 'Card' | 'Cheque' | 'Cash';
export type RecordStatus = 'Draft' | 'Confirmed' | 'Voided';

export interface Payment {
  id: string;
  invoiceId: string;
  clientId: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  reference: string;
  receiptNumber: string;
  notes?: string;
  status: RecordStatus;
  createdBy: string;
}

export type IncomeCategory = 'Project Milestone' | 'Retainer' | 'Consultation' | 'Maintenance' | 'Other';

export interface IncomeRecord {
  id: string;
  reference: string;
  clientId: string;
  projectId?: string;
  dateReceived: string;
  amount: number;
  paymentMethod: PaymentMethod;
  category: IncomeCategory;
  notes: string;
  status: RecordStatus;
  createdBy: string;
}

export type ExpenseCategory =
  | 'Hosting & Servers'
  | 'Domains'
  | 'Salaries'
  | 'Software Subscriptions'
  | 'Marketing'
  | 'Office'
  | 'Travel'
  | 'Equipment'
  | 'Other';

export interface Expense {
  id: string;
  reference: string;
  payee: string;
  category: ExpenseCategory;
  description: string;
  date: string;
  amount: number;
  paymentMethod: PaymentMethod;
  recurring: boolean;
  projectId?: string;
  status: RecordStatus;
  createdBy: string;
}

export type DocumentEntityType = 'Client' | 'Project' | 'Invoice' | 'Employee' | 'Company';
export type DocumentVisibility = 'All Team' | 'Managers' | 'Finance & CEO' | 'CEO Only';

export interface DocumentRecord {
  id: string;
  fileName: string;
  fileType: string;
  sizeLabel: string;
  uploadedBy: string;
  uploadDate: string;
  entityType: DocumentEntityType;
  entityId?: string;
  entityLabel: string;
  visibility: DocumentVisibility;
  fileUrl?: string;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  type: 'Task' | 'Project' | 'Finance' | 'HR';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  href: string;
}

export interface CalendarMeeting {
  id: string;
  title: string;
  date: string;
  time: string;
  attendeeIds: string[];
  notes?: string;
}

export interface CompanySettings {
  companyName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  taxId: string;
  defaultCurrency: 'PKR' | 'USD';
  defaultTaxRate: number;
  invoicePrefix: string;
  quotePrefix: string;
  paymentInstructions: string;
}
