import React from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { Button } from './button';

export function PermissionDenied({
  title = 'Access Restricted',
  message = 'Your current role does not have permission to view this section. Switch to an authorized role (e.g., CEO or Finance Manager) in the top bar to test this view.',
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div className="mx-auto my-12 max-w-md rounded-xl border border-[#EEEEF1] bg-white p-8 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#70005F]/10 text-[#70005F]">
        <ShieldAlert className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-[#20202A]">{title}</h2>
      <p className="mt-2 text-xs leading-relaxed text-[#777783]">{message}</p>
      <div className="mt-5 flex justify-center">
        <Link href="/dashboard">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
