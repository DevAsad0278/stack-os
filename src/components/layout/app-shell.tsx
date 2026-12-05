'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Bot,
  Briefcase,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Search,
  Settings,
  Users,
  UserCheck,
  Wallet,
  X,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOSStore } from '@/lib/store/os-store';
import { hasCapability } from '@/lib/permissions';
import type { Role } from '@/types/os';
import { useToast } from '@/components/ui/toast';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  visible?: (role: Role) => boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Clients', href: '/clients', icon: Users },
      { label: 'Projects', href: '/projects', icon: Briefcase },
      { label: 'Tasks', href: '/tasks', icon: CheckSquare },
      { label: 'Team & HR', href: '/team', icon: UserCheck },
      { label: 'Calendar', href: '/calendar', icon: CalendarDays },
    ],
  },
  {
    title: 'Business Operations',
    items: [
      {
        label: 'Finance',
        href: '/finance',
        icon: Wallet,
        visible: (r) => hasCapability(r, 'finance.view'),
      },
      {
        label: 'Invoices',
        href: '/invoices',
        icon: FileText,
        visible: (r) => hasCapability(r, 'invoices.manage'),
      },
      {
        label: 'Quotations',
        href: '/quotations',
        icon: FileSpreadsheet,
        visible: (r) => hasCapability(r, 'invoices.manage'),
      },
      {
        label: 'Expenses',
        href: '/expenses',
        icon: Receipt,
        visible: (r) => hasCapability(r, 'finance.view'),
      },
      { label: 'Documents', href: '/documents', icon: FolderOpen },
    ],
  },
  {
    title: 'Intelligence & Admin',
    items: [
      { label: 'Reports & Analytics', href: '/reports', icon: BarChart3 },
      { label: 'AI Assistant', href: '/assistant', icon: Bot },
      { label: 'Notifications', href: '/notifications', icon: Bell },
      {
        label: 'Settings & Roles',
        href: '/settings',
        icon: Settings,
        visible: (r) => hasCapability(r, 'settings.manage'),
      },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const {
    currentUser,
    activeRole,
    switchRole,
    notifications,
    clients,
    projects,
    tasks,
    invoices,
    resetDemoData,
  } = useOSStore();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { type: string; label: string; sub: string; href: string }[] = [];

    clients
      .filter((c) => c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((c) =>
        results.push({ type: 'Client', label: c.name, sub: c.contactPerson, href: `/clients/${c.id}` })
      );

    projects
      .filter((p) => p.name.toLowerCase().includes(q) || p.reference.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((p) =>
        results.push({ type: 'Project', label: p.name, sub: p.reference, href: `/projects/${p.id}` })
      );

    tasks
      .filter((t) => t.title.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((t) =>
        results.push({ type: 'Task', label: t.title, sub: t.status, href: '/tasks' })
      );

    if (hasCapability(activeRole, 'invoices.manage')) {
      invoices
        .filter((i) => i.number.toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((i) =>
          results.push({ type: 'Invoice', label: i.number, sub: i.status, href: '/invoices' })
        );
    }

    return results;
  }, [searchQuery, clients, projects, tasks, invoices, activeRole]);

  const renderNavContent = (isMobile = false) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[#EEEEF1] px-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 overflow-hidden"
          onClick={() => isMobile && setMobileOpen(false)}
        >
          <img
            src="/logo.jpeg"
            alt="Stack Fellows"
            className="h-8 w-8 shrink-0 rounded-md object-contain"
          />
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight text-[#20202A]">
                STACK FELLOWS
              </div>
              <div className="text-[10px] font-medium tracking-wider text-[#777783]">OS</div>
            </div>
          )}
        </Link>
        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden h-7 w-7 items-center justify-center rounded-md text-[#777783] hover:bg-[#F7F7F9] hover:text-[#20202A] lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-[#777783] hover:bg-[#F7F7F9]"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.visible || item.visible(activeRole)
          );
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.title}>
              {(!collapsed || isMobile) && (
                <div className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#777783]">
                  {group.title}
                </div>
              )}
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => isMobile && setMobileOpen(false)}
                        title={collapsed && !isMobile ? item.label : undefined}
                        className={cn(
                          'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                          active
                            ? 'bg-[#70005F]/8 text-[#70005F]'
                            : 'text-[#777783] hover:bg-[#F7F7F9] hover:text-[#20202A]',
                          collapsed && !isMobile && 'justify-center px-2'
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            active ? 'text-[#F20B87]' : 'text-[#777783]'
                          )}
                        />
                        {(!collapsed || isMobile) && (
                          <span className="truncate">{item.label}</span>
                        )}
                        {(!collapsed || isMobile) &&
                          item.href === '/notifications' &&
                          unreadCount > 0 && (
                            <span className="ml-auto rounded-full bg-[#F20B87] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                              {unreadCount}
                            </span>
                          )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-[#EEEEF1] p-3">
        {(!collapsed || isMobile) && (
          <div className="rounded-lg border border-[#EEEEF1] bg-[#F7F7F9] px-3 py-2 text-[11px] text-[#777783]">
            <span className="font-semibold text-[#20202A]">Prototype Mode</span>
            <p className="mt-0.5">Sample data only. Actions run locally in browser state.</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-white text-[#20202A]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'no-print hidden shrink-0 border-r border-[#EEEEF1] bg-white transition-all lg:block',
          collapsed ? 'w-[68px]' : 'w-64'
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#20202A]/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white shadow-xl">
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#EEEEF1] bg-white px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EEEEF1] text-[#20202A] hover:bg-[#F7F7F9] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Global Search */}
            <div className="relative w-52 sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Search clients, projects, tasks..."
                className="h-9 w-full rounded-[9px] border border-[#EEEEF1] bg-[#F7F7F9]/70 pl-9 pr-3 text-sm text-[#20202A] placeholder:text-[#777783] focus:border-[#BD078F] focus:bg-white focus:outline-none"
              />
              {searchFocused && searchQuery.trim() && (
                <div className="absolute left-0 right-0 top-11 z-40 rounded-xl border border-[#EEEEF1] bg-white p-1.5 shadow-lg">
                  {searchResults.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-[#777783]">No matching records.</div>
                  ) : (
                    searchResults.map((res, idx) => (
                      <button
                        key={`${res.href}-${idx}`}
                        type="button"
                        onMouseDown={() => {
                          router.push(res.href);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-[#F7F7F9]"
                      >
                        <div>
                          <div className="font-medium text-[#20202A]">{res.label}</div>
                          <div className="text-[#777783]">{res.sub}</div>
                        </div>
                        <span className="rounded bg-[#F7F7F9] px-1.5 py-0.5 text-[10px] font-medium text-[#777783]">
                          {res.type}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Prototype Role Switcher */}
            <div className="hidden items-center gap-1.5 rounded-lg border border-[#EEEEF1] bg-[#F7F7F9]/70 px-2.5 py-1 md:flex">
              <span className="text-[11px] font-medium text-[#777783]">Role:</span>
              <select
                aria-label="Active Role"
                value={activeRole}
                onChange={(e) => {
                  const next = e.target.value as Role;
                  switchRole(next);
                  toast({ title: `Switched view to ${next}`, variant: 'info' });
                }}
                className="bg-transparent text-xs font-semibold text-[#70005F] focus:outline-none cursor-pointer"
              >
                <option value="CEO">CEO</option>
                <option value="Project Manager">Project Manager</option>
                <option value="Team Member">Team Member</option>
                <option value="Finance Manager">Finance Manager</option>
              </select>
            </div>

            {/* Notifications */}
            <Link
              href="/notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EEEEF1] bg-white text-[#777783] hover:bg-[#F7F7F9] hover:text-[#20202A]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F20B87]" />
              )}
            </Link>

            {/* User Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-lg border border-[#EEEEF1] bg-white px-2.5 py-1.5 text-left hover:bg-[#F7F7F9]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#70005F] text-[11px] font-semibold text-white">
                  {currentUser.avatarInitials}
                </span>
                <div className="hidden sm:block">
                  <div className="text-xs font-medium text-[#20202A] leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-[#777783] leading-tight">{activeRole}</div>
                </div>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-11 z-40 w-56 rounded-xl border border-[#EEEEF1] bg-white p-1.5 shadow-lg">
                  <div className="border-b border-[#EEEEF1] px-3 py-2">
                    <div className="text-xs font-semibold text-[#20202A]">{currentUser.name}</div>
                    <div className="text-[11px] text-[#777783]">{currentUser.email}</div>
                  </div>
                  <div className="p-1 md:hidden">
                    <label className="block px-2 py-1 text-[10px] font-medium text-[#777783]">
                      Switch Role
                    </label>
                    <select
                      value={activeRole}
                      onChange={(e) => switchRole(e.target.value as Role)}
                      className="w-full rounded-md border border-[#EEEEF1] px-2 py-1 text-xs"
                    >
                      <option value="CEO">CEO</option>
                      <option value="Project Manager">Project Manager</option>
                      <option value="Team Member">Team Member</option>
                      <option value="Finance Manager">Finance Manager</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setUserMenuOpen(false);
                      toast({ title: 'Demo data reset to defaults', variant: 'info' });
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#20202A] hover:bg-[#F7F7F9]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#777783]" />
                    Reset sample data
                  </button>
                  <Link
                    href="/login"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#20202A] hover:bg-[#F7F7F9]"
                  >
                    <LogOut className="h-3.5 w-3.5 text-[#777783]" />
                    Sign out (Auth preview)
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Page Content */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
