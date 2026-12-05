import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { OSStoreProvider } from '@/lib/store/os-store';
import { ToastProvider } from '@/components/ui/toast';
import { BootGate } from '@/components/layout/boot-gate';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'STACK FELLOWS OS — Company Management System',
  description:
    'Centralized internal platform for Stack Fellows to manage clients, projects, tasks, team operations, finance, invoices, documents and reporting.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white font-sans text-[#20202A] antialiased">
        <ToastProvider>
          <OSStoreProvider>
            <BootGate>{children}</BootGate>
          </OSStoreProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
