'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, CheckSquare, Home, Menu, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOSStore } from '@/lib/store/os-store';

const TABS = [
  { label: 'Home', href: '/home', match: ['/home', '/dashboard'], icon: Home },
  { label: 'Clients', href: '/clients', match: ['/clients'], icon: Users },
  { label: 'Projects', href: '/projects', match: ['/projects'], icon: Briefcase },
  { label: 'Tasks', href: '/tasks', match: ['/tasks'], icon: CheckSquare },
  { label: 'More', href: '/more', match: ['/more', '/team', '/finance', '/expenses', '/invoices', '/quotations', '/calendar', '/documents', '/reports', '/assistant', '/notifications', '/settings'], icon: Menu },
];

export function BottomTabBar() {
  const pathname = usePathname();
  const { notifications } = useOSStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <nav
      aria-label="Primary Mobile Navigation"
      className="no-print fixed bottom-0 left-0 right-0 z-40 mx-auto w-full max-w-md overflow-hidden border-t border-[#EEEEF1] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm"
    >
      <div className="grid h-16 w-full grid-cols-5 items-center px-1">
        {TABS.map((tab) => {
          const active = tab.match.some(
            (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
          );
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-medium transition-colors',
                active ? 'text-[#70005F]' : 'text-[#777783] hover:text-[#20202A]'
              )}
            >
              <div className="relative">
                <Icon className={cn('h-5 w-5', active ? 'text-[#F20B87]' : 'text-[#777783]')} />
                {tab.label === 'More' && unreadCount > 0 && (
                  <span className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-[#F20B87]" />
                )}
              </div>
              <span className={cn(active && 'font-semibold')}>{tab.label}</span>
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#F20B87]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
