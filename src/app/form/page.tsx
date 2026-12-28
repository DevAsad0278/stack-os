'use client';

import React, { useState } from 'react';
import { CheckCircle2, FileText, GraduationCap, Phone, Send, User } from 'lucide-react';
import { AmbientBackground, BottomWave } from '@/components/layout/brand-ambient';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';

export default function PublicStudentFormPage() {
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!studentName.trim() || !studentClass.trim() || !phoneNumber.trim()) {
      setError('Please fill Student Name, Class, and Phone Number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/student-forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: studentName.trim(),
          studentClass: studentClass.trim(),
          phoneNumber: phoneNumber.trim(),
          description: description.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to submit form.');
        return;
      }
      setSubmitted(true);
      setStudentName('');
      setStudentClass('');
      setPhoneNumber('');
      setDescription('');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F7F7F9]">
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-between overflow-hidden border-x border-[#EEEEF1] bg-white px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] shadow-sm">
        <AmbientBackground />
        <BottomWave />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
          <img src="/logo.jpeg" alt="Stack Fellows" className="h-12 w-12 rounded-xl object-contain" />
          <div className="mt-1.5 text-base font-extrabold tracking-wide text-[#20202A]">
            STACK FELLOWS
          </div>
          <div className="text-[10px] font-medium tracking-[0.26em] text-[#777783]">
            STUDENT REGISTRATION FORM
          </div>

          <div className="mt-3.5 w-full rounded-[22px] border border-[#EEEEF1] bg-white/95 p-4 sm:p-5 shadow-[0_14px_40px_rgba(32,32,42,0.06)] backdrop-blur-sm">
            {submitted ? (
              <div className="py-5 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h1 className="text-lg font-bold text-[#20202A]">Submission Received</h1>
                <p className="text-xs text-[#777783]">
                  Thank you for registering with Stack Fellows. Our team has received your details and will contact you shortly.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-2 h-10 w-full justify-center"
                  onClick={() => setSubmitted(false)}
                >
                  Submit Another Response
                </Button>
              </div>
            ) : (
              <>
                <h1 className="text-base font-bold text-[#20202A]">Student Details</h1>
                <p className="mt-0.5 text-[11px] text-[#777783]">
                  Please complete the form below. No account login is required.
                </p>

                <form onSubmit={handleSubmit} className="mt-3.5 space-y-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#20202A]">
                      Student Name *
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
                      <Input
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="e.g. Ali Raza"
                        className="h-10 rounded-xl bg-[#F7F7F9]/70 pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#20202A]">
                      Class *
                    </label>
                    <div className="relative">
                      <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
                      <Input
                        required
                        value={studentClass}
                        onChange={(e) => setStudentClass(e.target.value)}
                        placeholder="e.g. Batch 61, Web Development, or BSCS"
                        className="h-10 rounded-xl bg-[#F7F7F9]/70 pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#20202A]">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
                      <Input
                        type="tel"
                        inputMode="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="03XX-XXXXXXX"
                        className="h-10 rounded-xl bg-[#F7F7F9]/70 pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#20202A]">
                      Description
                    </label>
                    <div className="relative">
                      <FileText className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#777783]" />
                      <Textarea
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Share your course interest, background, or any notes..."
                        className="rounded-xl bg-[#F7F7F9]/70 pl-10 pt-2"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                      {error}
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-11 w-full justify-center rounded-xl text-sm font-semibold"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Submitting...' : 'Submit Form'}
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>

        <p className="relative z-10 pt-2 text-center text-[11px] text-[#777783]">
          Stack Fellows · Official Student Intake
        </p>
      </div>
    </div>
  );
}
