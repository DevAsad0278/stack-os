import React from 'react';
import { MobileShell } from '@/components/layout/mobile-shell';

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <MobileShell>{children}</MobileShell>;
}
