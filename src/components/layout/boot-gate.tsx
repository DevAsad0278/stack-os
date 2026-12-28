'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AmbientBackground, BottomWave } from './brand-ambient';

export function BootGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const skipSplash = pathname === '/form';
  const [stage, setStage] = useState<'splash' | 'loading' | 'ready'>(
    skipSplash ? 'ready' : 'splash'
  );
  const [progress, setProgress] = useState(56);

  useEffect(() => {
    if (skipSplash) {
      setStage('ready');
      return;
    }
    const t1 = setTimeout(() => {
      setStage('loading');
    }, 1200);
    return () => clearTimeout(t1);
  }, [skipSplash]);

  useEffect(() => {
    if (stage !== 'loading') return;
    const p1 = setTimeout(() => setProgress(100), 80);
    const t2 = setTimeout(() => setStage('ready'), 1450);
    return () => {
      clearTimeout(p1);
      clearTimeout(t2);
    };
  }, [stage]);

  if (stage === 'splash') {
    return (
      <div className="min-h-screen bg-[#F7F7F9]">
        <div className="relative mx-auto flex min-h-screen w-full max-w-md items-center justify-center overflow-hidden border-x border-[#EEEEF1] bg-white">
          <AmbientBackground />
          <img
            src="/logo.jpeg"
            alt="Stack Fellows"
            className="relative z-10 h-28 w-28 object-contain"
          />
        </div>
      </div>
    );
  }

  if (stage === 'loading') {
    return (
      <div className="min-h-screen bg-[#F7F7F9]">
        <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center overflow-hidden border-x border-[#EEEEF1] bg-white px-6">
          <AmbientBackground />
          <div className="relative z-10 mb-16 flex flex-col items-center">
            <img
              src="/logo.jpeg"
              alt="Stack Fellows"
              className="h-24 w-24 object-contain"
            />
            <div className="mt-4 text-[22px] font-extrabold tracking-wide text-[#20202A]">
              STACK FELLOWS
            </div>
            <div className="mt-1 text-[11px] font-medium tracking-[0.28em] text-[#777783]">
              COMPANY OS
            </div>

            <div className="mt-8 h-1.5 w-52 overflow-hidden rounded-full bg-[#EEEEF1]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F20B87] to-[#70005F] transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <BottomWave />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
