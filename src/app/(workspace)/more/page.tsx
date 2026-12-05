'use client';

import React from 'react';
import Link from 'next/link';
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
  RotateCcw,
  Settings,
  Sparkles,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { ListCard } from '@/components/ui/list-card';
import { StatusBadge } from '@/components/ui/badge';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

export default function MorePage() {
  const { toast } = useToast();
  const { currentUser, activeRole, notifications, resetDemoData } = useOSStore();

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
        { label: 'AI Business Assistant', sub: 'Prototype business Q&A', href: '/assistant', icon: Bot },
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
      {/* Profile Card */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/70 p-4">
        <div className="flex items-center gap-3 min-w-0">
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

      {/* Prototype Utilities */}
      <div className="space-y-2 pt-1">
        <div className="px-1 text-[11px] font-semibold uppercase tracking-wider text-[#777783]">
          Session & Prototype
        </div>
        <div className="space-y-2">
          <ListCard href="/splash" showChevron>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F7F7F9] text-[#F20B87]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-[#20202A]">Preview Splash Screen</div>
                <div className="text-xs text-[#777783]">Splash → Login flow</div>
              </div>
            </div>
          </ListCard>

          <ListCard
            onClick={() => {
              resetDemoData();
              toast({ title: 'Demo data reset to defaults', variant: 'info' });
            }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F7F7F9] text-[#777783]">
                <RotateCcw className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-[#20202A]">Reset Sample Data</div>
                <div className="text-xs text-[#777783]">Restore initial prototype records</div>
              </div>
            </div>
          </ListCard>

          <Link
            href="/login"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#EEEEF1] bg-white text-sm font-medium text-red-600 hover:bg-red-50/40"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Link>
        </div>
      </div>
    </div>
  );
}
