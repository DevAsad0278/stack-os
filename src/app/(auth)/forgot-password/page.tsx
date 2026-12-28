'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { AmbientBackground, BottomWave, TopRightWave } from '@/components/layout/brand-ambient';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not process request.');
        setSubmitting(false);
        return;
      }
      setSent(true);
      toast({ title: 'Reset link sent (if account exists)', variant: 'info' });
    } catch {
      setErrorMsg('Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F7F7F9]">
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-center overflow-hidden border-x border-[#EEEEF1] bg-white px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <AmbientBackground />
        <TopRightWave />

        <div className="relative z-10 rounded-[22px] border border-[#EEEEF1]/90 bg-white/85 p-6 shadow-sm backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <img src="/logo.jpeg" alt="Stack Fellows" className="h-9 w-9 rounded-lg object-contain" />
            <div>
              <h1 className="text-base font-semibold text-[#20202A]">Reset Password</h1>
              <p className="text-xs text-[#777783]">STACK FELLOWS OS</p>
            </div>
          </div>

          {sent ? (
            <div className="mt-5 space-y-4">
              <p className="rounded-xl border border-[#EEEEF1] bg-[#F7F7F9] p-3 text-xs text-[#20202A]">
                If an active account matches <strong>{email}</strong>, a password reset link has been sent from{' '}
                <code>hr@stackfellows.com</code>.
              </p>
              <Link href="/login" className="block">
                <Button variant="outline" className="h-11 w-full justify-center">
                  Back to Sign in
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#20202A]">Work Email</label>
                <Input
                  type="email"
                  required
                  placeholder="name@stackfellows.com"
                  className="h-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}
              <Button type="submit" disabled={submitting} className="h-11 w-full justify-center">
                {submitting ? 'Sending...' : 'Send Reset Link'}
              </Button>
              <Link href="/login" className="block text-center text-xs text-[#777783] hover:text-[#20202A]">
                Back to Sign in
              </Link>
            </form>
          )}
        </div>

        <BottomWave />
      </div>
    </div>
  );
}
