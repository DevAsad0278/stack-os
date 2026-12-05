'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/login');
    }, 1200);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F7F7F9]">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center border-x border-[#EEEEF1] bg-white px-6">
        <img
          src="/logo.jpeg"
          alt="Stack Fellows"
          className="h-24 w-24 rounded-2xl object-contain"
        />
        <div className="mt-4 text-sm font-semibold tracking-wider text-[#20202A]">
          STACK FELLOWS OS
        </div>
        <div className="mt-6 h-1 w-24 overflow-hidden rounded-full bg-[#F7F7F9]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#F20B87]" />
        </div>
      </div>
    </div>
  );
}
