'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Fingerprint, Lock, Mail } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { AmbientBackground, BottomWave, TopRightWave } from '@/components/layout/brand-ambient';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('hamza.tariq@stackfellows.example');
  const [password, setPassword] = useState('demo-password');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: 'Signed in (Demo Prototype)', variant: 'info' });
    router.push('/home');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F9]">
      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-center overflow-hidden border-x border-[#EEEEF1] bg-white px-5 pb-36 pt-10">
        <AmbientBackground />
        <TopRightWave />

        <div className="relative z-10 flex flex-col items-center text-center">
          <img
            src="/logo.jpeg"
            alt="Stack Fellows"
            className="h-16 w-16 rounded-xl object-contain"
          />
          <div className="mt-2.5 text-lg font-extrabold tracking-wide text-[#20202A]">
            STACK FELLOWS
          </div>
          <div className="mt-0.5 text-[10px] font-medium tracking-[0.26em] text-[#777783]">
            COMPANY OS
          </div>
        </div>

        {/* Frosted Glass Login Card */}
        <div className="relative z-10 mt-6 rounded-[22px] border border-[#EEEEF1]/90 bg-white/80 p-6 shadow-[0_8px_30px_rgba(32,32,42,0.06)] backdrop-blur-xl">
          <h1 className="text-[22px] font-bold tracking-tight text-[#20202A]">Welcome Back</h1>
          <p className="mt-1 text-xs text-[#777783]">Sign in to manage your workspace</p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#20202A]">
                Email or Username
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
                <Input
                  type="email"
                  inputMode="email"
                  required
                  className="h-12 rounded-xl border-[#EEEEF1] bg-white/90 pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-[#20202A]">Password</label>
                <Link href="/forgot-password" className="text-xs font-semibold text-[#BD078F]">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="h-12 rounded-xl border-[#EEEEF1] bg-white/90 pl-10 pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#777783]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#F20B87] to-[#70005F] text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 cursor-pointer"
            >
              Sign In
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-1 border-t border-[#EEEEF1]" />
              <span className="px-3 text-[11px] font-medium text-[#777783]">or</span>
              <div className="flex-1 border-t border-[#EEEEF1]" />
            </div>

            <button
              type="button"
              onClick={() => {
                toast({
                  title: 'Biometric Sign-In (Demo Preview)',
                  description: 'Real fingerprint/WebAuthn requires backend auth setup.',
                  variant: 'info',
                });
                router.push('/home');
              }}
              className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-[#EEEEF1] bg-white/90 text-sm font-semibold text-[#20202A] transition-colors hover:bg-[#F7F7F9] cursor-pointer"
            >
              <Fingerprint className="h-5 w-5 text-[#BD078F]" />
              Sign in with Fingerprint
            </button>
          </form>
        </div>

        <p className="relative z-10 mt-5 text-center text-[11px] text-[#777783]">
          Stack Fellows Internal Workspace · Demo Prototype
        </p>

        <BottomWave />
      </div>
    </div>
  );
}
