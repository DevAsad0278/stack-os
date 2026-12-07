'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BottomSheet } from '@/components/ui/bottom-sheet';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'sf_pwa_banner_dismissed_at';
const DISMISS_TTL_MS = 24 * 60 * 60 * 1000;

let sharedDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<(ev: BeforeInstallPromptEvent | null) => void>();

function notifyPromptListeners(ev: BeforeInstallPromptEvent | null) {
  sharedDeferredPrompt = ev;
  promptListeners.forEach((fn) => fn(ev));
}

export function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

export function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isWebkit = /WebKit/i.test(ua);
  const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return isIos && isWebkit && !isOtherIosBrowser;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    sharedDeferredPrompt
  );
  const [standalone, setStandalone] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    setStandalone(isStandaloneMode());
    setIos(isIosSafari());
    promptListeners.add(setDeferredPrompt);
    return () => {
      promptListeners.delete(setDeferredPrompt);
    };
  }, []);

  const canInstall = !standalone && (Boolean(deferredPrompt) || ios);

  const triggerInstall = async (): Promise<'installed' | 'dismissed' | 'ios-guide' | 'unavailable'> => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        notifyPromptListeners(null);
        setStandalone(true);
        return 'installed';
      }
      return 'dismissed';
    }
    if (ios) {
      setIosGuideOpen(true);
      return 'ios-guide';
    }
    return 'unavailable';
  };

  return {
    canInstall,
    isStandalone: standalone,
    isIos: ios,
    iosGuideOpen,
    setIosGuideOpen,
    triggerInstall,
  };
}

export function PwaInstallBanner() {
  const { canInstall, isStandalone, iosGuideOpen, setIosGuideOpen, triggerInstall } = usePwaInstall();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      notifyPromptListeners(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      notifyPromptListeners(null);
      setDismissed(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    try {
      const raw = localStorage.getItem(DISMISS_KEY);
      const ts = raw ? Number(raw) : 0;
      setDismissed(Boolean(ts && Date.now() - ts < DISMISS_TTL_MS));
    } catch {
      setDismissed(false);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
  };

  return (
    <>
      {canInstall && !isStandalone && !dismissed && (
        <div className="sticky top-0 z-50 border-b border-[#F20B87]/20 bg-gradient-to-r from-[#70005F] to-[#BD078F] px-3 py-2 text-white shadow-sm">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/icons/icon-192.png"
                alt="Stack Fellows OS"
                className="h-8 w-8 shrink-0 rounded-lg bg-white object-cover p-0.5"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold leading-tight">
                  Install Stack Fellows OS
                </div>
                <div className="truncate text-[11px] text-white/85">
                  Add app icon to your home screen
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                onClick={() => void triggerInstall()}
                className="h-8 rounded-lg bg-white px-2.5 text-xs font-semibold text-[#70005F] hover:bg-white/90"
              >
                <Download className="h-3.5 w-3.5" />
                Install
              </Button>
              <button
                type="button"
                aria-label="Dismiss install notification"
                onClick={handleDismiss}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomSheet
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
        title="Install on iPhone / iPad"
      >
        <div className="space-y-3 text-sm text-[#20202A]">
          <p className="text-xs text-[#777783]">
            Safari mein Stack Fellows OS ko apni home screen par app ke taur par add karne ke liye:
          </p>
          <div className="rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/70 p-3 space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#70005F] text-[11px] font-semibold text-white">
                1
              </span>
              <span>
                Neeche Safari toolbar mein <Share className="inline h-3.5 w-3.5 text-[#70005F]" />{' '}
                <strong>Share</strong> button tap karein.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#70005F] text-[11px] font-semibold text-white">
                2
              </span>
              <span>
                Scroll karke <strong>Add to Home Screen</strong> select karein aur <strong>Add</strong> tap karein.
              </span>
            </div>
          </div>
          <Button
            type="button"
            className="h-10 w-full justify-center"
            onClick={() => setIosGuideOpen(false)}
          >
            Got it
          </Button>
        </div>
      </BottomSheet>
    </>
  );
}
