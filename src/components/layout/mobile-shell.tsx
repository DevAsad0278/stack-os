'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Bell, RefreshCw } from 'lucide-react';
import { useOSStore } from '@/lib/store/os-store';
import { AmbientBackground } from './brand-ambient';
import { BottomTabBar } from './bottom-tab-bar';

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
  if (pathname === '/student-forms') return 'Student Forms';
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
  const { loading, authenticated, error, refresh, activeRole, notifications } = useOSStore();

  useEffect(() => {
    if (!loading && !authenticated) {
      router.replace('/login');
    }
  }, [loading, authenticated, router]);

  const isTopLevel = TOP_LEVEL_ROUTES.includes(pathname);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const title = getScreenTitle(pathname);

  if (loading || !authenticated) {
    return (
      <div className="min-h-[100dvh] w-full bg-[#F7F7F9]">
        <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center border-x border-[#EEEEF1] bg-white p-6 text-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#EEEEF1] border-t-[#F20B87]" />
          <p className="mt-3 text-xs text-[#777783]">Loading workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-[#F7F7F9] text-[#20202A]">
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-md min-w-0 flex-col overflow-x-hidden border-x border-[#EEEEF1] bg-white shadow-sm">
        <AmbientBackground />
        <header className="no-print sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-2 border-b border-[#EEEEF1]/90 bg-white/85 px-4 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2.5">
            {!isTopLevel ? (
              <button
                type="button"
                onClick={() => router.back()}
                className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-[#20202A] hover:bg-[#F7F7F9]"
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
            <span className="inline-flex h-7 items-center rounded-full border border-[#EEEEF1] bg-[#F7F7F9] px-2.5 text-[11px] font-semibold text-[#70005F]">
              {activeRole}
            </span>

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

        <main className="relative z-10 min-w-0 w-full flex-1 overflow-x-hidden px-4 pb-24 pt-4">
          {error && (
            <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">{error}</span>
              </div>
              <button
                type="button"
                onClick={() => refresh()}
                className="inline-flex shrink-0 items-center gap-1 font-semibold underline"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          )}
          {children}
        </main>

        <BottomTabBar />
      </div>
    </div>
  );
}
