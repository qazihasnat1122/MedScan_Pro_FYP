'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebase/client';
import { LogoMark } from '@/components/ui/Logo';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);

    try {
      // 1. Authenticate with Firebase Client SDK (connected to local emulator port 9099)
      const auth = getFirebaseAuth();
      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);

      // 2. Mint fresh ID token
      const idToken = await userCredential.user.getIdToken(true);

      // 3. Post to /api/auth/session to create HttpOnly SameSite=Strict session cookie
      // Note: X-Requested-With header is required by CSRF middleware
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ idToken }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server session generation failed.');
      }

      // 4. Determine destination route based on query parameter or verified role
      const redirectParam = searchParams.get('redirect');
      // Only same-origin relative paths: reject "//host", "/\host" and absolute URLs (open-redirect guard)
      let safeRedirect =
        redirectParam && /^\/(?![/\\])/.test(redirectParam) ? redirectParam : null;

      // Normalize bare /company or /company/ to the primary dashboard
      if (safeRedirect === '/company' || safeRedirect === '/company/') {
        safeRedirect = '/company/dashboard';
      }

      if (safeRedirect) {
        router.push(safeRedirect);
      } else {
        const platformRole = data.user?.platformRole;
        if (platformRole === 'admin' || platformRole === 'super_admin') {
          router.push('/admin');
        } else if (platformRole === 'company_user') {
          router.push('/company/dashboard');
        } else {
          router.push('/');
        }
      }
      router.refresh();
    } catch (err: any) {
      console.error('[MedScan Pro Login Error]', err);
      let userMessage = 'Authentication failed. Please check your credentials and try again.';

      if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password'
      ) {
        userMessage = 'Incorrect email or password. Please verify your details and try again.';
      } else if (err.code === 'auth/network-request-failed') {
        userMessage = 'Network error: Cannot reach authentication service. Please check your network connection.';
      } else if (err.code === 'auth/invalid-email') {
        userMessage = 'Please enter a valid email address.';
      } else if (err.code === 'auth/user-disabled') {
        userMessage = 'This account has been disabled. Please contact your administrator.';
      } else if (err.message) {
        userMessage = err.message;
      }

      setError(userMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F9F9] flex flex-col justify-center py-6 sm:py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-md lg:max-w-4xl mx-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden flex flex-col lg:flex-row lg:min-h-[580px]">
        
        {/* LEFT PANEL: BRAND EXPERIENCE & VISUAL SCANNER ARTWORK (Desktop only) */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#F4F9F9] via-white to-[#EBF7F9]/60 p-10 lg:p-12 border-r border-slate-200/80 flex-col justify-between relative overflow-hidden shrink-0">
          {/* Subtle ambient lighting */}
          <div className="absolute -top-16 -left-16 w-64 h-64 bg-[#08A7B5]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-teal-200/25 rounded-full blur-3xl pointer-events-none" />

          {/* Brand Header */}
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <LogoMark className="h-10 w-10 shrink-0 transition-transform group-hover:scale-105" />
              <div>
                <span className="font-black text-xl text-slate-900 tracking-tight flex items-center">
                  MedScan <span className="text-brand-light ml-1">Pro</span>
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[#14B8A6] font-bold block">
                  Medicine Verification Platform
                </span>
              </div>
            </Link>
          </div>

          {/* Heading & Illustrative Scanner Visual */}
          <div className="relative z-10 my-auto py-6 space-y-6">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7F9] border border-[#BCE4E8]/80 text-[#075A70] text-xs font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#075A70]" />
                Medicine Safety Platform
              </span>
              <h1 className="text-3xl lg:text-4xl font-black text-slate-950 tracking-tight leading-tight">
                Your Medicine Safety Platform.
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
                Manage medicine records, review submissions, and keep track of batches — all in one place.
              </p>
            </div>

            {/* Illustrative Compact Scanner Graphic */}
            <div className="relative max-w-xs pt-2">
              {/* Floating Verified Chip */}
              <div className="absolute -top-1 -right-2 z-20 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-xl shadow-md border border-slate-200 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
                <span>Verified Record</span>
              </div>

              {/* Smartphone Frame */}
              <div className="bg-slate-900 rounded-[28px] p-3 shadow-xl border-2 border-slate-800">
                <div className="h-2 w-16 bg-slate-800 rounded-full mx-auto mb-2" />
                
                {/* Simulated Screen */}
                <div className="bg-slate-950 rounded-2xl p-3 space-y-2.5 overflow-hidden border border-slate-800/80">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pb-1.5 border-b border-slate-800">
                    <span className="font-semibold text-slate-200">Scanner Viewport</span>
                    <span className="text-teal-400 font-mono text-[9px] uppercase tracking-wider">Active</span>
                  </div>

                  {/* Viewfinder Feed */}
                  <div className="relative h-28 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 rounded-xl overflow-hidden flex items-center justify-center p-2.5 border border-slate-800">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,184,166,0.15),transparent_70%)] pointer-events-none" />

                    {/* Medicine Packaging Card */}
                    <div className="w-full bg-white rounded-lg shadow-sm border border-slate-200 p-2 relative flex items-center justify-between gap-2 select-none">
                      <div className="space-y-0.5">
                        <span className="text-[7px] font-bold text-[#075A70] uppercase block">Prescription</span>
                        <div className="text-[10px] font-black text-slate-900 leading-none">Amoxicillin 500mg</div>
                        <div className="text-[7px] text-slate-400 font-mono">LOT: B-AUG-2026-QR</div>
                      </div>
                      <div className="p-1 bg-slate-50 border border-slate-200 rounded shrink-0">
                        <svg className="w-6 h-6 text-slate-900" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M2 2h5v5H2V2zm2 2v1h1V4H4zM2 17h5v5H2v-5zm2 2v1h1v-1H4zM17 2h5v5h-5V2zm2 2v1h1V4h-1z" />
                          <path d="M9 2h2v2H9zm3 0h1v4h-1zm2 3h2v2h-2zm-5 2h2v2h-2zm6 2h1v3h-1zm-7 1h3v2h-3zm-7 2h2v1H2zm4 0h2v3H6zm8 0h3v1h-3zm-3 2h2v3h-2zm5 1h2v3h-2z" />
                        </svg>
                      </div>
                    </div>

                    {/* Viewfinder Glowing Corners */}
                    <div className="absolute inset-2 pointer-events-none">
                      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#14B8A6] rounded-tl shadow-[0_0_6px_rgba(20,184,166,0.7)]" />
                      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#14B8A6] rounded-tr shadow-[0_0_6px_rgba(20,184,166,0.7)]" />
                      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#14B8A6] rounded-bl shadow-[0_0_6px_rgba(20,184,166,0.7)]" />
                      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#14B8A6] rounded-br shadow-[0_0_6px_rgba(20,184,166,0.7)]" />

                      {/* Animated Vertical Scan Laser */}
                      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#14B8A6] to-transparent shadow-[0_0_8px_2px_rgba(20,184,166,0.85)] motion-safe:animate-scan" />
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className="flex items-center justify-center gap-1.5 text-[9px] text-teal-300 font-medium pt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6] animate-pulse" />
                    <span>Scanning medicine code...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Brand Footer */}
          <div className="relative z-10 pt-4 border-t border-slate-200/70 flex items-center justify-between text-xs text-slate-500">
            <span>Medicine Safety & Verification</span>
            <span className="text-[#075A70] font-bold">MedScan Pro</span>
          </div>
        </div>

        {/* RIGHT PANEL: AUTHENTICATION FORM */}
        <div className="w-full lg:w-1/2 p-6 sm:p-10 lg:p-12 flex flex-col justify-between bg-white shrink-0">
          <div className="w-full space-y-6 my-auto">
            
            {/* Mobile Header with App Logo */}
            <div className="lg:hidden flex items-center gap-3 pb-4 border-b border-slate-100">
              <LogoMark className="h-9 w-9 shrink-0" />
              <div>
                <span className="font-black text-lg text-slate-900 tracking-tight flex items-center">
                  MedScan <span className="text-brand-light ml-1">Pro</span>
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[#14B8A6] font-bold block">
                  Medicine Verification Platform
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                Welcome Back
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Sign in to your MedScan Pro account.
              </p>
            </div>

            {/* Expired Session Notice */}
            {searchParams.get('session') === 'expired' && !error && (
              <div className="p-3.5 bg-[#EBF7F9]/80 border border-[#BCE4E8] rounded-xl text-brand text-xs font-medium flex items-center gap-2.5">
                <svg className="w-4 h-4 text-[#075A70] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Your previous session has expired. Please sign in again.</span>
              </div>
            )}

            {/* Error Notification */}
            {error && (
              <div
                role="alert"
                className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-800 text-xs leading-relaxed animate-in fade-in duration-200"
              >
                <svg className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="font-semibold">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email-input"
                  className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  autoComplete="email"
                  className="w-full px-4 py-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#075A70] focus:border-[#075A70] transition shadow-xs disabled:opacity-60 disabled:cursor-not-allowed"
                  placeholder="name@company.com"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password-input"
                  className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    autoComplete="current-password"
                    className="w-full px-4 py-3 pr-12 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#075A70] focus:border-[#075A70] transition shadow-xs disabled:opacity-60 disabled:cursor-not-allowed"
                    placeholder="••••••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-[#075A70]"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-5 bg-[#075A70] hover:bg-[#054455] active:bg-[#043745] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign In →</span>
                )}
              </button>
            </form>

            {/* Discovery Link for New Company Registration */}
            <div className="mt-4 pt-3 text-center border-t border-slate-100">
              <p className="text-xs text-slate-600">
                New pharmaceutical company?{' '}
                <Link
                  href="/register"
                  className="font-bold text-[#075A70] hover:text-[#054455] hover:underline transition"
                >
                  Register your company
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-[#075A70] transition"
            >
              <span>←</span>
              <span>Back to Homepage</span>
            </Link>
            <span className="font-medium text-slate-400">Secure Access</span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F9F9] flex items-center justify-center p-4">Loading Portal...</div>}>
      <LoginForm />
    </Suspense>
  );
}
