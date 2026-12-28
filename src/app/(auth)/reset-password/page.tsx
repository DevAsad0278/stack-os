'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { AmbientBackground, BottomWave, TopRightWave } from '@/components/layout/brand-ambient';

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const token = params.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (password.length < 10 || password !== confirm) {
      setErrorMsg('Passwords must match and be at least 10 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Reset failed.');
        setSubmitting(false);
        return;
      }
      toast({ title: 'Password updated. Please sign in.' });
      router.replace('/login');
    } catch {
      setErrorMsg('Network error.');
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 rounded-[22px] border border-[#EEEEF1]/90 bg-white/85 p-6 shadow-sm backdrop-blur-xl">
      <h1 className="text-base font-semibold text-[#20202A]">Set New Password</h1>
      <p className="mt-1 text-xs text-[#777783]">Choose a strong password (min 10 characters).</p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#20202A]">New Password</label>
          <Input
            type="password"
            required
            className="h-11"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#20202A]">Confirm Password</label>
          <Input
            type="password"
            required
            className="h-11"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {errorMsg}
          </div>
        )}
        <Button type="submit" disabled={submitting || !token} className="h-11 w-full justify-center">
          {submitting ? 'Updating...' : 'Update Password'}
        </Button>
        <Link href="/login" className="block text-center text-xs text-[#777783]">
          Back to Sign in
        </Link>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F7F7F9]">
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-center overflow-hidden border-x border-[#EEEEF1] bg-white px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <AmbientBackground />
        <TopRightWave />
        <Suspense fallback={<div className="text-center text-xs text-[#777783]">Loading...</div>}>
          <ResetPasswordForm />
        </Suspense>
        <BottomWave />
      </div>
    </div>
  );
}
