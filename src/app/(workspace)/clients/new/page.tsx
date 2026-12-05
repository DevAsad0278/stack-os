'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { PermissionDenied } from '@/components/ui/permission-denied';
import { hasCapability } from '@/lib/permissions';
import { normalizePhone } from '@/lib/utils';
import { useOSStore } from '@/lib/store/os-store';
import { useToast } from '@/components/ui/toast';

const clientSchema = z.object({
  name: z.string().min(2, 'Client / company display name is required'),
  company: z.string().min(2, 'Legal / full company name is required'),
  contactPerson: z.string().min(2, 'Contact person is required'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  whatsapp: z.string().optional(),
  country: z.string().min(2, 'Country is required'),
  address: z.string().min(3, 'Address is required'),
  website: z.string().optional(),
  leadSource: z.enum(['Referral', 'LinkedIn', 'Website', 'Upwork', 'Outbound', 'Event']),
  clientType: z.enum(['Retainer', 'Project-Based', 'Enterprise', 'Startup']),
  ownerId: z.string().min(1, 'Owner is required'),
  status: z.enum(['Lead', 'Prospect', 'Active', 'Inactive', 'Archived']),
  leadStage: z.enum(['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost']),
  notes: z.string().optional(),
});

type ClientFormValues = z.infer<typeof clientSchema>;

export default function NewClientPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { clients, team, activeRole, addClient } = useOSStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      country: 'Pakistan',
      leadSource: 'Referral',
      clientType: 'Project-Based',
      ownerId: team[0]?.id ?? 'usr-1',
      status: 'Lead',
      leadStage: 'New Lead',
    },
  });

  if (!hasCapability(activeRole, 'clients.manage')) {
    return <PermissionDenied />;
  }

  const watchedEmail = watch('email') ?? '';
  const watchedPhone = normalizePhone(watch('phone') ?? '');
  const duplicateClient = clients.find(
    (c) =>
      (watchedEmail && c.email.toLowerCase() === watchedEmail.trim().toLowerCase()) ||
      (watchedPhone && normalizePhone(c.phone) === watchedPhone)
  );

  const onSubmit = (values: ClientFormValues) => {
    const normalizedPhone = normalizePhone(values.phone);
    const created = addClient({
      ...values,
      phone: normalizedPhone,
      whatsapp: normalizePhone(values.whatsapp || values.phone),
      website: values.website || undefined,
      notes: values.notes || '',
    });
    toast({ title: 'Client created', description: `${created.name} added to CRM.` });
    router.push(`/clients/${created.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Add New Client"
        description="Create a new client or lead record in Stack Fellows CRM."
        actions={
          <Link href="/clients">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Clients
            </Button>
          </Link>
        }
      />

      {duplicateClient && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <span className="font-semibold">Possible duplicate detected:</span>{' '}
            <Link href={`/clients/${duplicateClient.id}`} className="underline font-medium">
              {duplicateClient.name}
            </Link>{' '}
            already uses this email or phone number. Review before creating a duplicate record.
          </div>
        </div>
      )}

      <Card className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Client Name *</label>
              <Input {...register('name')} placeholder="e.g. Khyber Logistics Group" />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Company Legal Name *</label>
              <Input {...register('company')} placeholder="e.g. Khyber Logistics (Pvt.) Ltd." />
              {errors.company && <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Contact Person *</label>
              <Input {...register('contactPerson')} placeholder="Full name" />
              {errors.contactPerson && (
                <p className="mt-1 text-xs text-red-600">{errors.contactPerson.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Email *</label>
              <Input type="email" {...register('email')} placeholder="contact@company.example" />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Phone *</label>
              <Input {...register('phone')} placeholder="+92 300 1234567" />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">WhatsApp Number</label>
              <Input {...register('whatsapp')} placeholder="Defaults to phone if blank" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Country *</label>
              <Input {...register('country')} />
              {errors.country && <p className="mt-1 text-xs text-red-600">{errors.country.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Website</label>
              <Input {...register('website')} placeholder="https://example.com" />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Address *</label>
              <Input {...register('address')} placeholder="Street, city" />
              {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Lead Source</label>
              <Select {...register('leadSource')}>
                <option value="Referral">Referral</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Website">Website</option>
                <option value="Upwork">Upwork</option>
                <option value="Outbound">Outbound</option>
                <option value="Event">Event</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Client Type</label>
              <Select {...register('clientType')}>
                <option value="Project-Based">Project-Based</option>
                <option value="Retainer">Retainer</option>
                <option value="Enterprise">Enterprise</option>
                <option value="Startup">Startup</option>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Assigned Owner</label>
              <Select {...register('ownerId')}>
                {team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Status</label>
              <Select {...register('status')}>
                <option value="Lead">Lead</option>
                <option value="Prospect">Prospect</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#20202A]">Internal Notes</label>
              <Textarea rows={3} {...register('notes')} placeholder="Scope summary, key stakeholders..." />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#EEEEF1] pt-4">
            <Link href="/clients">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button type="submit">Save Client</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
