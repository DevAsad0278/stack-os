'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Fingerprint, KeyRound, Shield } from 'lucide-react';
import { startRegistration } from '@simplewebauthn/browser';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

export default function SettingsPage() {
  const { toast } = useToast();
  const { activeRole, currentUser, settings, updateSettings } = useOSStore();
  const [form, setForm] = useState(settings);

  const [bioEnabled, setBioEnabled] = useState(false);
  const [bioCount, setBioCount] = useState(0);
  const [bioLoading, setBioLoading] = useState(true);
  const [bioBusy, setBioBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  const isCeo = hasCapability(activeRole, 'settings.manage');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const loadBiometricStatus = async () => {
    setBioLoading(true);
    try {
      const res = await fetch('/api/auth/biometric/status', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { enabled: boolean; count: number };
        setBioEnabled(data.enabled);
        setBioCount(data.count);
      }
    } finally {
      setBioLoading(false);
    }
  };

  useEffect(() => {
    loadBiometricStatus();
  }, []);

  const handleToggleFingerprint = async () => {
    if (bioBusy || bioLoading) return;
    setBioBusy(true);
    try {
      if (bioEnabled) {
        const res = await fetch('/api/auth/biometric/status', { method: 'DELETE' });
        if (!res.ok) throw new Error('Could not disable fingerprint login.');
        setBioEnabled(false);
        setBioCount(0);
        toast({ title: 'Fingerprint login disabled', variant: 'info' });
      } else {
        const optRes = await fetch('/api/auth/biometric/register-options', { method: 'POST' });
        const options = await optRes.json();
        if (!optRes.ok) throw new Error(options.error || 'Could not start fingerprint setup.');

        const attestation = await startRegistration({ optionsJSON: options });
        const verifyRes = await fetch('/api/auth/biometric/register-verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(attestation),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) throw new Error(verifyData.error || 'Fingerprint verification failed.');

        await loadBiometricStatus();
        toast({ title: 'Fingerprint login enabled on this device' });
      }
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : 'Fingerprint update cancelled',
        variant: 'error',
      });
    } finally {
      setBioBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 10) {
      toast({ title: 'New password must be at least 10 characters.', variant: 'error' });
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to update password.');
      setCurrentPassword('');
      setNewPassword('');
      toast({ title: 'Password updated successfully' });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : 'Password update failed',
        variant: 'error',
      });
    } finally {
      setPwBusy(false);
    }
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    toast({ title: 'Company settings updated' });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Account & Settings"
        description={`Security preferences for ${currentUser.email}`}
        actions={
          isCeo ? (
            <Link href="/settings/roles">
              <Button variant="outline" size="sm">
                <Shield className="h-3.5 w-3.5" />
                Roles Matrix
              </Button>
            </Link>
          ) : undefined
        }
      />

      {/* Per-user Fingerprint / Biometric Toggle */}
      <Card>
        <CardHeader
          title="Fingerprint / Biometric Login"
          description="Enable device fingerprint or passkey to sign in without typing your password."
        />
        <div className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F20B87]/10 text-[#BD078F]">
              <Fingerprint className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#20202A]">
                {bioLoading
                  ? 'Checking status...'
                  : bioEnabled
                  ? `Enabled (${bioCount} device${bioCount === 1 ? '' : 's'})`
                  : 'Disabled'}
              </div>
              <div className="text-xs text-[#777783]">
                {bioEnabled
                  ? 'You can sign in using your fingerprint on the Login screen.'
                  : 'Turn ON to register this phone or laptop fingerprint.'}
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={bioEnabled}
            aria-label="Toggle Fingerprint Login"
            disabled={bioLoading || bioBusy}
            onClick={handleToggleFingerprint}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
              bioEnabled ? 'bg-[#F20B87]' : 'bg-[#EEEEF1]'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                bioEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </Card>

      {/* Change Password for any signed-in user */}
      <Card>
        <CardHeader
          title="Change Password"
          description="Update your account password (minimum 10 characters)."
        />
        <form onSubmit={handleChangePassword} className="space-y-3 p-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#20202A]">Current Password</label>
            <Input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#20202A]">New Password</label>
            <Input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={pwBusy} size="sm" className="h-10 w-full justify-center">
            <KeyRound className="h-3.5 w-3.5" />
            {pwBusy ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </Card>

      {/* CEO-only Company Profile & Billing Defaults */}
      {isCeo && (
        <Card>
          <CardHeader title="Company Identity & Billing Defaults" />
          <form onSubmit={handleSaveCompany} className="space-y-4 p-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#20202A]">Company Name</label>
                <Input
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#20202A]">Email</label>
                <Input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#20202A]">Phone</label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#20202A]">Address</label>
                <Input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20202A]">Currency</label>
                  <Select
                    value={form.defaultCurrency}
                    onChange={(e) =>
                      setForm({ ...form, defaultCurrency: e.target.value as 'PKR' | 'USD' })
                    }
                  >
                    <option value="PKR">PKR</option>
                    <option value="USD">USD</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20202A]">Default Tax (%)</label>
                  <Input
                    type="number"
                    min={0}
                    value={form.defaultTaxRate}
                    onChange={(e) =>
                      setForm({ ...form, defaultTaxRate: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#20202A]">
                  Invoice Payment Instructions
                </label>
                <Textarea
                  rows={2}
                  value={form.paymentInstructions}
                  onChange={(e) => setForm({ ...form, paymentInstructions: e.target.value })}
                />
              </div>
            </div>

            <Button type="submit" className="h-10 w-full justify-center">
              Save Company Settings
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
