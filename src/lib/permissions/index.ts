import type { Role } from '@/types/os';

export type Capability =
  | 'dashboard.company'
  | 'clients.view'
  | 'clients.manage'
  | 'projects.view'
  | 'projects.manage'
  | 'tasks.viewAll'
  | 'tasks.createAssign'
  | 'team.viewFull'
  | 'team.viewSalaries'
  | 'team.manageHR'
  | 'finance.view'
  | 'finance.manage'
  | 'invoices.manage'
  | 'documents.viewRestricted'
  | 'reports.company'
  | 'reports.finance'
  | 'reports.projects'
  | 'assistant.use'
  | 'settings.manage';

const ROLE_CAPABILITIES: Record<Role, Capability[]> = {
  CEO: [
    'dashboard.company',
    'clients.view',
    'clients.manage',
    'projects.view',
    'projects.manage',
    'tasks.viewAll',
    'tasks.createAssign',
    'team.viewFull',
    'team.viewSalaries',
    'team.manageHR',
    'finance.view',
    'finance.manage',
    'invoices.manage',
    'documents.viewRestricted',
    'reports.company',
    'reports.finance',
    'reports.projects',
    'assistant.use',
    'settings.manage',
  ],
  'Project Manager': [
    'clients.view',
    'clients.manage',
    'projects.view',
    'projects.manage',
    'tasks.viewAll',
    'tasks.createAssign',
    'team.viewFull',
    'reports.projects',
    'assistant.use',
  ],
  'Team Member': [
    'clients.view',
    'projects.view',
    'assistant.use',
  ],
  'Finance Manager': [
    'clients.view',
    'projects.view',
    'team.viewSalaries',
    'finance.view',
    'finance.manage',
    'invoices.manage',
    'documents.viewRestricted',
    'reports.finance',
    'assistant.use',
  ],
};

export function hasCapability(role: Role, capability: Capability): boolean {
  return ROLE_CAPABILITIES[role]?.includes(capability) ?? false;
}

export function canAccessRoute(role: Role, pathname: string): boolean {
  if (pathname.startsWith('/finance') || pathname.startsWith('/expenses')) {
    return hasCapability(role, 'finance.view');
  }
  if (pathname.startsWith('/invoices') || pathname.startsWith('/quotations')) {
    return hasCapability(role, 'invoices.manage');
  }
  if (pathname.startsWith('/settings')) {
    return hasCapability(role, 'settings.manage');
  }
  return true;
}

export const PERMISSION_MATRIX_ROWS: {
  label: string;
  CEO: string;
  'Project Manager': string;
  'Team Member': string;
  'Finance Manager': string;
}[] = [
  {
    label: 'View company dashboard',
    CEO: 'Full',
    'Project Manager': 'Limited',
    'Team Member': 'Personal/team summary',
    'Finance Manager': 'Finance summary',
  },
  {
    label: 'Manage clients',
    CEO: 'Full',
    'Project Manager': 'Assigned clients',
    'Team Member': 'Read assigned only',
    'Finance Manager': 'Read as needed',
  },
  {
    label: 'Manage projects',
    CEO: 'Full',
    'Project Manager': 'Assigned projects',
    'Team Member': 'Assigned projects',
    'Finance Manager': 'Read finance fields',
  },
  {
    label: 'Create / assign tasks',
    CEO: 'Full',
    'Project Manager': 'Assigned projects',
    'Team Member': 'Own tasks',
    'Finance Manager': 'No',
  },
  {
    label: 'View team directory',
    CEO: 'Full',
    'Project Manager': 'Team relevant',
    'Team Member': 'Basic directory',
    'Finance Manager': 'Basic directory',
  },
  {
    label: 'View salary records',
    CEO: 'Full',
    'Project Manager': 'No',
    'Team Member': 'No',
    'Finance Manager': 'Authorized',
  },
  {
    label: 'Manage income / payments',
    CEO: 'Full',
    'Project Manager': 'No',
    'Team Member': 'No',
    'Finance Manager': 'Full',
  },
  {
    label: 'Manage expenses',
    CEO: 'Full',
    'Project Manager': 'No',
    'Team Member': 'No',
    'Finance Manager': 'Full',
  },
  {
    label: 'Create quotations / invoices',
    CEO: 'Full',
    'Project Manager': 'No',
    'Team Member': 'No',
    'Finance Manager': 'Full',
  },
  {
    label: 'View reports',
    CEO: 'Full',
    'Project Manager': 'Project reports',
    'Team Member': 'Personal tasks',
    'Finance Manager': 'Finance reports',
  },
  {
    label: 'Manage settings / roles',
    CEO: 'Full',
    'Project Manager': 'No',
    'Team Member': 'No',
    'Finance Manager': 'No',
  },
];
