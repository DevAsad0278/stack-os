'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Bell } from 'lucide-react';
import { useOSStore } from '@/lib/store/os-store';
import { AmbientBackground } from './brand-ambient';
import { BottomTabBar } from './bottom-tab-bar';
import type { Role } from '@/types/os';
import { useToast } from '@/components/ui/toast';

const TOP_LEVEL_ROUTES = ['/home', '/dashboard', '/clients', '/projects', '/tasks', '/more'];

function getScreenTitle(pathname: string): string {
  if (pathname === '/home' || pathname === '/dashboard') return 'Home';
  if (pathname === '/clients') return 'Clients';
  if (pathname === '/clients/new') return 'New Client';
  if (pathname.startsWith('/clients/')) return 'Client Profile';
  if (pathname === '/projects') return 'Projects';
  if (pathname === '/projects/new') return 'New Project';
  if (pathname.startsWith('/projects/')) return 'Project Details';
  if (pathname === '/tasks') return 'Tasks';
  if (pathname === '/more') return 'More';
  if (pathname === '/team') return 'Team & HR';
  if (pathname.startsWith('/team/')) return 'Employee Profile';
  if (pathname === '/finance') return 'Finance';
  if (pathname === '/expenses') return 'Expenses';
  if (pathname === '/invoices') return 'Invoices';
  if (pathname === '/quotations') return 'Quotations';
  if (pathname === '/calendar') return 'Calendar';
  if (pathname === '/documents') return 'Documents';
  if (pathname === '/reports') return 'Reports';
  if (pathname === '/assistant') return 'AI Assistant';
  if (pathname === '/notifications') return 'Notifications';
  if (pathname === '/settings') return 'Settings';
  if (pathname === '/settings/roles') return 'Roles & Permissions';
  return 'Stack Fellows OS';
}

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { activeRole, switchRole, notifications } = useOSStore();

  const isTopLevel = TOP_LEVEL_ROUTES.includes(pathname);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const title = getScreenTitle(pathname);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F7F7F9] text-[#20202A]">
      <div className="relative mx-auto flex min-h-screen w-full max-w-md min-w-0 flex-col overflow-x-hidden border-x border-[#EEEEF1] bg-white shadow-sm">
        <AmbientBackground />
        {/* Native-style Mobile AppHeader */}
        <header className="no-print sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-2 border-b border-[#EEEEF1]/90 bg-white/85 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5 min-w-0">
            {!isTopLevel ? (
              <button
                type="button"
                onClick={() => router.back()}
                className="flex h-10 w-10 -ml-2 items-center justify-center rounded-full text-[#20202A] hover:bg-[#F7F7F9]"
                aria-label="Go back"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : (
              <img
                src="/logo.jpeg"
                alt="Stack Fellows"
                className="h-7 w-7 shrink-0 rounded-md object-contain"
              />
            )}
            <span className="truncate text-base font-semibold tracking-tight text-[#20202A]">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Active Role"
              value={activeRole}
              onChange={(e) => {
                const next = e.target.value as Role;
                switchRole(next);
                toast({ title: `Role switched to ${next}`, variant: 'info' });
              }}
              className="h-8 rounded-full border border-[#EEEEF1] bg-[#F7F7F9] px-2.5 text-[11px] font-semibold text-[#70005F] focus:outline-none cursor-pointer"
            >
              <option value="CEO">CEO</option>
              <option value="Project Manager">PM</option>
              <option value="Team Member">Member</option>
              <option value="Finance Manager">Finance</option>
            </select>

            <Link
              href="/notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#20202A] hover:bg-[#F7F7F9]"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F20B87] px-1 text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* Scrollable Screen Content */}
        <main className="relative z-10 min-w-0 w-full flex-1 overflow-x-hidden px-4 pb-24 pt-4">{children}</main>

        {/* 5-Destination Bottom Tab Bar */}
        <BottomTabBar />
      </div>
    </div>
  );
}
