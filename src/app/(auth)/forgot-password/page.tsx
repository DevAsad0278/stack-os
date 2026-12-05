'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast({
      title: 'Reset preview',
      description: 'Password reset emails require backend auth integration.',
      variant: 'info',
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F7F9]">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center border-x border-[#EEEEF1] bg-white px-6 py-10">
        <Link
          href="/login"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-[#777783]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>

        <div className="flex items-center gap-3">
          <img
            src="/logo.jpeg"
            alt="Stack Fellows"
            className="h-10 w-10 rounded-lg object-contain"
          />
          <div>
            <h1 className="text-lg font-semibold text-[#20202A]">Forgot Password</h1>
            <p className="text-xs text-[#777783]">STACK FELLOWS OS</p>
          </div>
        </div>

        {sent ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl border border-[#EEEEF1] bg-[#F7F7F9] p-4 text-xs text-[#20202A]">
              Prototype notice: Reset links are not sent in the frontend-only build.
            </p>
            <Link href="/login" className="block">
              <Button variant="outline" className="h-11 w-full justify-center">
                Back to Login
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#20202A]">Work Email</label>
              <Input
                type="email"
                inputMode="email"
                required
                className="h-11 bg-[#F7F7F9]/60"
                placeholder="name@stackfellows.example"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button type="submit" className="h-11 w-full justify-center">
              Send Reset Link
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
