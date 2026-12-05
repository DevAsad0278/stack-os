'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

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
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center border-x border-[#EEEEF1] bg-white px-6 py-10">
        <div className="flex flex-col items-center text-center">
          <img
            src="/logo.jpeg"
            alt="Stack Fellows"
            className="h-16 w-16 rounded-xl object-contain"
          />
          <div className="mt-2 text-xs font-semibold tracking-widest text-[#70005F]">
            STACK FELLOWS OS
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-[#20202A]">
            Welcome Back
          </h1>
          <p className="mt-1 text-sm text-[#777783]">Sign in to manage your workspace.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#20202A]">
              Email or Username
            </label>
            <Input
              type="email"
              inputMode="email"
              required
              className="h-11 bg-[#F7F7F9]/60"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-[#20202A]">Password</label>
              <Link href="/forgot-password" className="text-xs font-medium text-[#BD078F]">
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                required
                className="h-11 bg-[#F7F7F9]/60 pr-11"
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

          <Button type="submit" className="mt-2 h-11 w-full justify-center text-sm">
            Sign In
          </Button>
        </form>

        <div className="mt-6 rounded-xl border border-[#EEEEF1] bg-[#F7F7F9]/70 p-3 text-center text-xs text-[#777783]">
          Demo prototype credentials pre-filled. No real server authentication is active yet.
        </div>
      </div>
    </div>
  );
}
