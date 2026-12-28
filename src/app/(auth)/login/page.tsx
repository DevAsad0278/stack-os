'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Fingerprint, Lock, Mail } from 'lucide-react';
import { startAuthentication } from '@simplewebauthn/browser';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { useOSStore } from '@/lib/store/os-store';
import { AmbientBackground, BottomWave, TopRightWave } from '@/components/layout/brand-ambient';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { refresh } = useOSStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Invalid email or password.');
        setSubmitting(false);
        return;
      }
      await refresh();
      toast({ title: 'Signed in successfully' });
      router.push('/home');
    } catch {
      setErrorMsg('Unable to reach authentication server.');
      setSubmitting(false);
    }
  };

  const handleFingerprintLogin = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const optRes = await fetch('/api/auth/biometric/login-options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() || undefined }),
      });
      const options = await optRes.json();
      if (!optRes.ok) {
        setErrorMsg(options.error || 'Fingerprint login unavailable.');
        setSubmitting(false);
        return;
      }

      const assertion = await startAuthentication({ optionsJSON: options });
      const verifyRes = await fetch('/api/auth/biometric/login-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assertion),
      });
      const verifyData = (await verifyRes.json().catch(() => ({}))) as { error?: string };
      if (!verifyRes.ok) {
        setErrorMsg(verifyData.error || 'Fingerprint verification failed.');
        setSubmitting(false);
        return;
      }

      await refresh();
      toast({ title: 'Signed in with Fingerprint' });
      router.push('/home');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Fingerprint prompt cancelled.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F7F7F9]">
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-between overflow-hidden border-x border-[#EEEEF1] bg-white px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
        <AmbientBackground />
        <TopRightWave />

        <div className="relative z-10 flex flex-1 flex-col justify-center">
          <div className="flex flex-col items-center text-center">
            <img
              src="/logo.jpeg"
              alt="Stack Fellows"
              className="h-12 w-12 rounded-xl object-contain"
            />
            <div className="mt-1.5 text-base font-extrabold tracking-wide text-[#20202A]">
              STACK FELLOWS
            </div>
            <div className="text-[10px] font-medium tracking-[0.26em] text-[#777783]">
              COMPANY OS
            </div>
          </div>

          <div className="mt-4 rounded-[22px] border border-[#EEEEF1]/90 bg-white/85 p-5 shadow-[0_8px_30px_rgba(32,32,42,0.06)] backdrop-blur-xl">
            <h1 className="text-xl font-bold tracking-tight text-[#20202A]">Welcome Back</h1>
            <p className="mt-0.5 text-xs text-[#777783]">Sign in to manage your workspace</p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#20202A]">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
                  <Input
                    type="email"
                    inputMode="email"
                    required
                    placeholder="ceo@stackfellows.com"
                    className="h-11 rounded-xl border-[#EEEEF1] bg-white/90 pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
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
                    placeholder="Enter your password"
                    className="h-11 rounded-xl border-[#EEEEF1] bg-white/90 pl-10 pr-11"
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

              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#F20B87] to-[#70005F] text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>

              <div className="relative flex items-center py-0.5">
                <div className="flex-1 border-t border-[#EEEEF1]" />
                <span className="px-3 text-[11px] font-medium text-[#777783]">or</span>
                <div className="flex-1 border-t border-[#EEEEF1]" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleFingerprintLogin}
                className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#EEEEF1] bg-white/90 text-sm font-semibold text-[#20202A] transition-colors hover:bg-[#F7F7F9] disabled:opacity-60 cursor-pointer"
              >
                <Fingerprint className="h-5 w-5 text-[#BD078F]" />
                Sign in with Fingerprint
              </button>
            </form>
          </div>
        </div>

        <p className="relative z-10 pt-3 text-center text-[11px] text-[#777783]">
          Stack Fellows Internal Workspace
        </p>

        <BottomWave />
      </div>
    </div>
  );
}
