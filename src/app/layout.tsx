import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { OSStoreProvider } from '@/lib/store/os-store';
import { ToastProvider } from '@/components/ui/toast';
import { BootGate } from '@/components/layout/boot-gate';
import { PwaInstallBanner } from '@/components/layout/pwa-install';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#70005F',
};

export const metadata: Metadata = {
  title: 'STACK FELLOWS OS — Company Management System',
  description:
    'Centralized internal platform for Stack Fellows to manage clients, projects, tasks, team operations, finance, invoices, documents and reporting.',
  manifest: '/manifest.webmanifest',
  applicationName: 'Stack Fellows OS',
  appleWebApp: {
    capable: true,
    title: 'Stack OS',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png', sizes: '64x64' },
      { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white font-sans text-[#20202A] antialiased">
        <ToastProvider>
          <OSStoreProvider>
            <PwaInstallBanner />
            <BootGate>{children}</BootGate>
          </OSStoreProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
