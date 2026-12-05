'use client';

import React from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { PermissionDenied } from '@/components/ui/permission-denied';
import { hasCapability, PERMISSION_MATRIX_ROWS } from '@/lib/permissions';
import { useOSStore } from '@/lib/store/os-store';

export default function RolesPermissionsPage() {
  const { activeRole } = useOSStore();

  if (!hasCapability(activeRole, 'settings.manage')) {
    return <PermissionDenied />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Roles & Permissions"
        description="Use the top bar role selector to preview each role."
      />

      <div className="space-y-2.5">
        {PERMISSION_MATRIX_ROWS.map((row) => (
          <Card key={row.label} className="p-3.5 space-y-2">
            <div className="text-sm font-semibold text-[#20202A]">{row.label}</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-[#F7F7F9] p-2">
                <span className="text-[#777783]">CEO: </span>
                <span className="font-semibold text-emerald-700">{row.CEO}</span>
              </div>
              <div className="rounded-lg bg-[#F7F7F9] p-2">
                <span className="text-[#777783]">PM: </span>
                <span className="font-medium">{row['Project Manager']}</span>
              </div>
              <div className="rounded-lg bg-[#F7F7F9] p-2">
                <span className="text-[#777783]">Member: </span>
                <span className="font-medium">{row['Team Member']}</span>
              </div>
              <div className="rounded-lg bg-[#F7F7F9] p-2">
                <span className="text-[#777783]">Finance: </span>
                <span className="font-medium">{row['Finance Manager']}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
