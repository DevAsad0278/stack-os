'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Bot,
  CalendarDays,
  Camera,
  Download,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  FolderOpen,
  GraduationCap,
  LogOut,
  Receipt,
  Settings,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { startRegistration } from '@simplewebauthn/browser';
import { ListCard } from '@/components/ui/list-card';
import { StatusBadge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/ui/user-avatar';
import { usePwaInstall } from '@/components/layout/pwa-install';
import { hasCapability } from '@/lib/permissions';
import { uploadToCloudinary } from '@/lib/cloudinary/client';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

export default function MorePage() {
  const router = useRouter();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { currentUser, activeRole, notifications, logout, refresh } = useOSStore();
  const [busy, setBusy] = useState(false);
  const { canInstall, triggerInstall } = usePwaInstall();
  const [bioEnabled, setBioEnabled] = useState(false);

  useEffect(() => {
    fetch('/api/auth/biometric/status', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { enabled?: boolean } | null) => {
        if (d?.enabled) setBioEnabled(true);
      })
      .catch(() => {});
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const canViewFinance = hasCapability(activeRole, 'finance.view');
  const canManageInvoices = hasCapability(activeRole, 'invoices.manage');
  const canManageSettings = hasCapability(activeRole, 'settings.manage');
  const isCeo = activeRole === 'CEO';

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const uploaded = await uploadToCloudinary(file, 'avatar');
      const res = await fetch('/api/profile/avatar', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatarUrl: uploaded.secureUrl }),
      });
      if (!res.ok) throw new Error('Failed to save profile photo.');
      await refresh();
      toast({ title: 'Profile photo updated' });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : 'Upload failed',
        variant: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterFingerprint = async () => {
    if (bioEnabled) {
      router.push('/settings');
      return;
    }
    setBusy(true);
    try {
      const optRes = await fetch('/api/auth/biometric/register-options', { method: 'POST' });
      const options = await optRes.json();
      if (!optRes.ok) throw new Error(options.error || 'Could not start registration.');

      const attestation = await startRegistration({ optionsJSON: options });
      const verifyRes = await fetch('/api/auth/biometric/register-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(attestation),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error || 'Verification failed.');

      setBioEnabled(true);
      toast({ title: 'Fingerprint registered on this device' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('previously registered')) {
        setBioEnabled(true);
        toast({ title: 'Fingerprint is already enabled on this device!' });
      } else {
        toast({
          title: msg || 'Fingerprint registration cancelled',
          variant: 'error',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const menuGroups = [
    {
      title: 'People & Schedule',
      items: [
        { label: 'Team & HR', sub: 'Directory, leave & profiles', href: '/team', icon: UserCheck },
        ...(isCeo
          ? [
              {
                label: 'Student Forms',
                sub: 'Public /form submissions',
                href: '/student-forms',
                icon: GraduationCap,
              },
            ]
          : []),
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
        { label: 'Documents', sub: 'Cloudinary files & records', href: '/documents', icon: FolderOpen },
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
              { label: 'Account & Settings', sub: 'Fingerprint login, password & company', href: '/settings', icon: Settings },
            ]
          : [
              { label: 'Account & Settings', sub: 'Fingerprint login & password', href: '/settings', icon: Settings },
            ]),
      ],
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/70 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar
              name={currentUser.name}
              avatarInitials={currentUser.avatarInitials}
              avatarUrl={currentUser.avatarUrl}
              size="lg"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-[#20202A]">{currentUser.name}</div>
              <div className="truncate text-xs text-[#777783]">{currentUser.jobTitle}</div>
            </div>
          </div>
          <StatusBadge label={activeRole} tone="purple" />
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAvatarUpload}
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#EEEEF1] bg-white text-xs font-medium text-[#20202A] cursor-pointer"
          >
            <Camera className="h-3.5 w-3.5 text-[#70005F]" />
            Profile Photo
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleRegisterFingerprint}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              bioEnabled
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-[#EEEEF1] bg-white text-[#20202A]'
            }`}
          >
            <Fingerprint className={`h-3.5 w-3.5 ${bioEnabled ? 'text-emerald-600' : 'text-[#BD078F]'}`} />
            {bioEnabled ? 'Fingerprint Active' : 'Enable Fingerprint'}
          </button>
        </div>

        {canInstall && (
          <button
            type="button"
            onClick={() => void triggerInstall()}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#70005F] text-xs font-medium text-white hover:bg-[#5c004e] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Install Stack OS App on Home Screen
          </button>
        )}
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
