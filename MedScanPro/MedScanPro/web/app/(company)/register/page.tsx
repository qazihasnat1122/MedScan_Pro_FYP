'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogoMark } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';

export default function RegisterCompanyPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    companyName: '',
    registrationNumber: '',
    contactEmail: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState<{
    companyName: string;
    registrationNumber: string;
    contactEmail: string;
  } | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (globalError) setGlobalError(null);
  }

  function validateClient(): boolean {
    const errors: Record<string, string> = {};

    if (!formData.companyName.trim()) {
      errors['companyName'] = 'Company legal name is required.';
    } else if (formData.companyName.trim().length < 2) {
      errors['companyName'] = 'Company name must be at least 2 characters.';
    }

    if (!formData.registrationNumber.trim()) {
      errors['registrationNumber'] = 'Registration / License number is required.';
    } else if (formData.registrationNumber.trim().length < 2) {
      errors['registrationNumber'] = 'Registration number must be at least 2 characters.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.contactEmail.trim()) {
      errors['contactEmail'] = 'Official contact email is required.';
    } else if (!emailRegex.test(formData.contactEmail.trim())) {
      errors['contactEmail'] = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      errors['password'] = 'Account password is required.';
    } else if (formData.password.length < 8) {
      errors['password'] = 'Password must be at least 8 characters long.';
    }

    if (!formData.confirmPassword) {
      errors['confirmPassword'] = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errors['confirmPassword'] = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGlobalError(null);

    if (!validateClient()) {
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register-company', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          companyName: formData.companyName.trim(),
          registrationNumber: formData.registrationNumber.trim().toUpperCase(),
          contactEmail: formData.contactEmail.trim().toLowerCase(),
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.details) {
          setFieldErrors(data.details);
        }
        throw new Error(data.error || 'Registration submission failed. Please verify your details.');
      }

      setSuccessData({
        companyName: formData.companyName.trim(),
        registrationNumber: formData.registrationNumber.trim().toUpperCase(),
        contactEmail: formData.contactEmail.trim().toLowerCase(),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed. Please check network connection.';
      setGlobalError(message);
    } finally {
      setLoading(false);
    }
  }

  // ── Success State Screen ─────────────────────────────────────────────
  if (successData) {
    return (
      <div className="min-h-screen bg-[#F4F9F9] flex flex-col justify-center items-center py-10 px-4 font-sans">
        <div className="w-full max-w-lg p-8 sm:p-10 bg-white rounded-3xl shadow-xl border border-slate-200/90 text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-xs">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Pending DRAP Regulatory Review</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Registration Submitted Successfully
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
              Your pharmaceutical organization application has been received and queued for regulatory accreditation.
            </p>
          </div>

          {/* Submission Summary Card */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 text-left space-y-3">
            <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-200/60">
              <span className="text-slate-500 font-semibold uppercase tracking-wider">Company Legal Name</span>
              <span className="font-bold text-slate-900">{successData.companyName}</span>
            </div>
            <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-200/60">
              <span className="text-slate-500 font-semibold uppercase tracking-wider">License Number</span>
              <span className="font-mono font-bold text-slate-800">{successData.registrationNumber}</span>
            </div>
            <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-200/60">
              <span className="text-slate-500 font-semibold uppercase tracking-wider">Contact Email</span>
              <span className="text-slate-700 font-medium">{successData.contactEmail}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold uppercase tracking-wider">Application Status</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
                Under Review
              </span>
            </div>
          </div>

          <div className="text-left bg-teal-50/60 border border-teal-200/80 rounded-2xl p-4 text-xs text-teal-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5 text-teal-950">
              <svg className="w-4 h-4 text-teal-700 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Next Steps:
            </p>
            <p className="text-slate-600 pl-5 leading-relaxed">
              You can now sign in using your official email and password. Your Company Dashboard will display your review progress. Medicine and batch submissions will be unlocked once DRAP approves your credentials.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <Button
              type="button"
              variant="primary"
              className="w-full bg-[#075A70] hover:bg-[#054354] py-3 text-sm font-bold shadow-md shadow-[#075A70]/15"
              onClick={() => router.push('/login')}
            >
              Sign In to Company Portal
            </Button>
            <p className="text-xs text-slate-400">
              Need assistance?{' '}
              <Link href="/" className="text-[#075A70] font-bold hover:underline">
                Return to MedScan Pro Home
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Registration Form Screen ──────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F4F9F9] flex flex-col justify-center items-center py-10 px-4 font-sans">
      <div className="w-full max-w-lg p-8 sm:p-10 bg-white rounded-3xl shadow-xl border border-slate-200/90 text-center space-y-6">
        
        {/* Header with Logo */}
        <div className="flex flex-col items-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <LogoMark className="h-10 w-10 shrink-0 transition-transform group-hover:scale-105" />
            <span className="font-black text-xl text-slate-900 tracking-tight">
              MedScan <span className="text-brand-light">Pro</span>
            </span>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7F9] border border-[#BCE4E8]/80 text-[#075A70] text-xs font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-[#075A70]" />
            Pharmaceutical Manufacturer Portal
          </div>
          <h2 className="text-2xl font-black text-slate-950 tracking-tight pt-1">
            Register Your Organization
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm">
            Create an official manufacturing partner account for verified DRAP catalogue integration.
          </p>
        </div>

        {/* Global Error Banner */}
        {globalError && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium text-left flex items-start gap-2.5">
            <svg className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <span className="font-bold block mb-0.5">Registration Error</span>
              <span>{globalError}</span>
            </div>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-left" noValidate>
          {/* 1. Company Legal Name */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Company Legal Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              disabled={loading}
              placeholder="e.g. Acme Laboratories Ltd."
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-xl placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#08A7B5] focus:border-[#075A70] transition-colors ${
                fieldErrors['companyName'] ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300'
              }`}
            />
            {fieldErrors['companyName'] && (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors['companyName']}</p>
            )}
          </div>

          {/* 2. Registration / License Number */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Registration / Manufacturing License # <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="registrationNumber"
              value={formData.registrationNumber}
              onChange={handleChange}
              disabled={loading}
              placeholder="e.g. ML-0042-PK"
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-xl placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#08A7B5] focus:border-[#075A70] transition-colors font-mono ${
                fieldErrors['registrationNumber'] ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300'
              }`}
            />
            {fieldErrors['registrationNumber'] ? (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors['registrationNumber']}</p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-400">Must match your DRAP-issued manufacturing license.</p>
            )}
          </div>

          {/* 3. Official Contact Email */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Official Corporate Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              name="contactEmail"
              value={formData.contactEmail}
              onChange={handleChange}
              disabled={loading}
              placeholder="regulatory@company.com"
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-xl placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#08A7B5] focus:border-[#075A70] transition-colors ${
                fieldErrors['contactEmail'] ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300'
              }`}
            />
            {fieldErrors['contactEmail'] ? (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors['contactEmail']}</p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-400">This will be used as your primary administrator sign-in.</p>
            )}
          </div>

          {/* 4. Password */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Account Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                placeholder="At least 8 characters"
                className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-xl placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#08A7B5] focus:border-[#075A70] transition-colors pr-10 ${
                  fieldErrors['password'] ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {fieldErrors['password'] ? (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors['password']}</p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-400">Must be at least 8 characters long.</p>
            )}
          </div>

          {/* 5. Confirm Password */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Confirm Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
                placeholder="Re-enter your password"
                className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-xl placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#08A7B5] focus:border-[#075A70] transition-colors pr-10 ${
                  fieldErrors['confirmPassword'] ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                tabIndex={-1}
              >
                {showConfirmPassword ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {fieldErrors['confirmPassword'] && (
              <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors['confirmPassword']}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="w-full bg-[#075A70] hover:bg-[#054354] py-3 text-sm font-bold shadow-md shadow-[#075A70]/15"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Submitting Registration...
                </span>
              ) : (
                'Submit Application for Review'
              )}
            </Button>
          </div>
        </form>

        {/* Existing account footer */}
        <p className="text-xs text-slate-500">
          Already registered?{' '}
          <Link href="/login" className="text-[#075A70] font-bold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
