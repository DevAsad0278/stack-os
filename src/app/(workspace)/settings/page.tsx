'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Shield } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { PermissionDenied } from '@/components/ui/permission-denied';
import { hasCapability } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

export default function SettingsPage() {
  const { toast } = useToast();
  const { activeRole, settings, updateSettings } = useOSStore();
  const [form, setForm] = useState(settings);

  if (!hasCapability(activeRole, 'settings.manage')) {
    return <PermissionDenied />;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    toast({ title: 'Company settings updated' });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Settings & Company Profile"
        description="Configure company details, billing defaults and role permissions."
        actions={
          <Link href="/settings/roles">
            <Button variant="outline" size="sm">
              <Shield className="h-3.5 w-3.5" />
              Roles & Permissions Matrix
            </Button>
          </Link>
        }
      />

      <Card>
        <CardHeader title="Company Identity & Billing Defaults" />
        <form onSubmit={handleSave} className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Company Name</label>
              <Input
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Tagline</label>
              <Input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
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
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Address</label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Default Currency</label>
              <Select
                value={form.defaultCurrency}
                onChange={(e) =>
                  setForm({ ...form, defaultCurrency: e.target.value as 'PKR' | 'USD' })
                }
              >
                <option value="PKR">PKR (Pakistani Rupee)</option>
                <option value="USD">USD (US Dollar)</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Default Tax Rate (%)</label>
              <Input
                type="number"
                min={0}
                value={form.defaultTaxRate}
                onChange={(e) =>
                  setForm({ ...form, defaultTaxRate: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Invoice Prefix</label>
              <Input
                value={form.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Quotation Prefix</label>
              <Input
                value={form.quotePrefix}
                onChange={(e) => setForm({ ...form, quotePrefix: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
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

          <div className="flex justify-end border-t border-[#EEEEF1] pt-4">
            <Button type="submit">Save Settings</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
