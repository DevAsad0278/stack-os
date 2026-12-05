import type { Role } from '@/types/os';

export type Capability =
  | 'dashboard.company'
  | 'clients.view'
  | 'clients.manage'
  | 'projects.view'
  | 'projects.manage'
  | 'tasks.viewAll'
  | 'tasks.createAssign'
  | 'team.viewSalaries'
  | 'team.manageHR'
  | 'finance.view'
  | 'finance.manage'
  | 'invoices.manage'
  | 'reports.finance'
  | 'reports.projects'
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
    'team.viewSalaries',
    'team.manageHR',
    'finance.view',
    'finance.manage',
    'invoices.manage',
    'reports.finance',
    'reports.projects',
    'settings.manage',
  ],
  'Project Manager': [
    'clients.view',
    'clients.manage',
    'projects.view',
    'projects.manage',
    'tasks.viewAll',
    'tasks.createAssign',
    'reports.projects',
  ],
  'Team Member': ['clients.view', 'projects.view'],
  'Finance Manager': [
    'clients.view',
    'projects.view',
    'team.viewSalaries',
    'finance.view',
    'finance.manage',
    'invoices.manage',
    'reports.finance',
  ],
};

export function hasCapability(role: Role, capability: Capability): boolean {
  return ROLE_CAPABILITIES[role]?.includes(capability) ?? false;
}
