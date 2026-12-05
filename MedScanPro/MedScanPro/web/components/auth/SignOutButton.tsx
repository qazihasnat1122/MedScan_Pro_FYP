'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebase/client';

interface SignOutButtonProps {
  className?: string;
  showText?: boolean;
}

export function SignOutButton({ className, showText = false }: SignOutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut(e: React.MouseEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      // 1. Invalidate session cookie on server
      await fetch('/api/auth/session', {
        method: 'DELETE',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      });

      // 2. Clear Firebase client auth state
      const auth = getFirebaseAuth();
      await signOut(auth);
    } catch {
      // Proceed to login even if network call failed
    } finally {
      setLoading(false);
      router.push('/login');
      router.refresh();
    }
  }

  return (
    <button
      onClick={handleSignOut}
      disabled={loading}
      className={className || "text-slate-400 hover:text-rose-600 transition-colors p-1 flex items-center gap-1.5"}
      title="Sign out"
      type="button"
    >
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
      {showText && <span className="text-xs font-medium">{loading ? 'Signing out...' : 'Sign Out'}</span>}
    </button>
  );
}
