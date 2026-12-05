'use client';

import React from 'react';

/**
 * Official MedScan Pro Logo
 * Directly uses the authentic Flutter mobile application logo asset.
 */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <img
      src="/brand/medscan_logo.png"
      alt="MedScan Pro Logo"
      className={`${className} object-contain rounded-xl shadow-xs`}
    />
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`font-display font-extrabold tracking-tight text-xl leading-none ${light ? 'text-white' : 'text-slate-900'}`}>
      MedScan<span className="text-[#08A7B5]">&nbsp;Pro</span>
    </span>
  );
}
