'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Bot,
  CalendarDays,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  LogOut,
  Receipt,
  Settings,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { ListCard } from '@/components/ui/list-card';
import { StatusBadge } from '@/components/ui/badge';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';

export default function MorePage() {
  const router = useRouter();
  const { currentUser, activeRole, notifications, logout } = useOSStore();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const canViewFinance = hasCapability(activeRole, 'finance.view');
  const canManageInvoices = hasCapability(activeRole, 'invoices.manage');
  const canManageSettings = hasCapability(activeRole, 'settings.manage');

  const menuGroups = [
    {
      title: 'People & Schedule',
      items: [
        { label: 'Team & HR', sub: 'Directory, leave & profiles', href: '/team', icon: UserCheck },
        { label: 'Calendar', sub: 'Milestones, tasks & meetings', href: '/calendar', icon: CalendarDays },
      ],
    },
    ...(canViewFinance || canManageInvoices
      ? [
          {
            title: 'Finance & Billing',
            items: [
              ...(canViewFinance
                ? [
                    { label: 'Finance Overview', sub: 'Income, cashflow & receivables', href: '/finance', icon: Wallet },
                    { label: 'Expenses', sub: 'Overhead & project costs', href: '/expenses', icon: Receipt },
                  ]
                : []),
              ...(canManageInvoices
                ? [
                    { label: 'Invoices', sub: 'Billing, partial payments & PDF', href: '/invoices', icon: FileText },
                    { label: 'Quotations', sub: 'Client proposals & quotes', href: '/quotations', icon: FileSpreadsheet },
                  ]
                : []),
            ],
          },
        ]
      : []),
    {
      title: 'Workspace & Intelligence',
      items: [
        { label: 'Documents', sub: 'Client, project & company files', href: '/documents', icon: FolderOpen },
        { label: 'Reports & Analytics', sub: 'Role-scoped metrics & CSV', href: '/reports', icon: BarChart3 },
        { label: 'AI Business Assistant', sub: 'Authorized business Q&A', href: '/assistant', icon: Bot },
        {
          label: 'Notifications',
          sub: `${unreadCount} unread alerts`,
          href: '/notifications',
          icon: Bell,
        },
        ...(canManageSettings
          ? [
              { label: 'Settings & Permissions', sub: 'Company profile & RBAC matrix', href: '/settings', icon: Settings },
            ]
          : []),
      ],
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/70 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#70005F] text-sm font-semibold text-white">
            {currentUser.avatarInitials}
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-[#20202A]">{currentUser.name}</div>
            <div className="truncate text-xs text-[#777783]">{currentUser.jobTitle}</div>
          </div>
        </div>
        <StatusBadge label={activeRole} tone="purple" />
      </div>

      {menuGroups.map((group) => (
        <div key={group.title} className="space-y-2">
          <div className="px-1 text-[11px] font-semibold uppercase tracking-wider text-[#777783]">
            {group.title}
          </div>
          <div className="space-y-2">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <ListCard key={item.href} href={item.href} showChevron>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F7F7F9] text-[#70005F]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#20202A]">{item.label}</div>
                      <div className="truncate text-xs text-[#777783]">{item.sub}</div>
                    </div>
                  </div>
                </ListCard>
              );
            })}
          </div>
        </div>
      ))}

      <div className="pt-1">
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace('/login');
          }}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#EEEEF1] bg-white text-sm font-medium text-red-600 hover:bg-red-50/40 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
