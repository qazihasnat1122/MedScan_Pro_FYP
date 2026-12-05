'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { LogoMark, Wordmark } from '@/components/ui/Logo';

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-[#075A70] selection:text-white antialiased">
      {/* 1. CLEAN MODERN HEADER */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Official Flutter Logo + Wordmark */}
          <Link href="/" className="flex items-center gap-3 group">
            <LogoMark className="h-10 w-10 shrink-0 transition-transform group-hover:scale-105" />
            <div className="flex flex-col">
              <Wordmark />
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Medicine Verification Platform
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#features" className="hover:text-[#075A70] transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-[#075A70] transition-colors">How It Works</a>
            <a href="#portals" className="hover:text-[#075A70] transition-colors">Portals</a>
            <a href="#mobile" className="hover:text-[#075A70] transition-colors">Mobile App</a>
            <a href="#security" className="hover:text-[#075A70] transition-colors">Security</a>
          </nav>

          {/* Action CTAs: One Single Prominent Sign In */}
          <div className="flex items-center gap-3">
            <Link
              href="/login?redirect=/company/dashboard"
              className="hidden lg:inline-flex px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-[#075A70] transition-colors"
            >
              Company Portal
            </Link>
            <Link
              href="/login?redirect=/admin"
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-[#075A70] transition-colors"
            >
              Admin Portal
            </Link>
            <Link
              href="/login"
              className="px-5 py-2.5 text-sm font-bold rounded-xl bg-[#075A70] text-white hover:bg-[#054455] shadow-sm hover:shadow transition-all"
            >
              Sign In
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-[#075A70]"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {menuOpen && (
          <nav id="mobile-nav" className="md:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-2 text-sm font-semibold text-slate-700">
            {[
              { href: '#features', label: 'Features' },
              { href: '#how-it-works', label: 'How It Works' },
              { href: '#portals', label: 'Portals' },
              { href: '#mobile', label: 'Mobile App' },
              { href: '#security', label: 'Security' },
            ].map((item) => (
              <a key={item.href} href={item.href} onClick={closeMenu} className="block px-3 py-2 rounded-lg hover:bg-slate-50">
                {item.label}
              </a>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200">
              <Link href="/login?redirect=/company/dashboard" onClick={closeMenu} className="text-center px-3 py-2 rounded-lg border border-slate-300 text-slate-800 text-xs font-bold">
                Company Portal
              </Link>
              <Link href="/login?redirect=/admin" onClick={closeMenu} className="text-center px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold">
                Admin Portal
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* 2. BEAUTIFUL BRIGHT HERO (FLUTTER MOBILE APP INSPIRATION) */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 overflow-hidden bg-gradient-to-b from-[#F4F9F9] via-white to-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left Column: Clear Simple Message */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF7F9] border border-[#BCE4E8] text-[#075A70] text-xs font-bold uppercase tracking-wider shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#075A70] animate-pulse" />
                <span>Medicine Verification & Safety</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.12]">
                Check Your Medicine. <br />
                <span className="text-[#075A70]">Stay Safe.</span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 max-w-2xl font-normal leading-relaxed mx-auto lg:mx-0">
                Verify medicine details, check batch information, and stay informed about safety alerts.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  href="/login"
                  className="px-8 py-3.5 rounded-xl bg-[#075A70] hover:bg-[#054455] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <span>Access Portal</span>
                  <span aria-hidden="true">→</span>
                </Link>

                <a
                  href="#how-it-works"
                  className="px-8 py-3.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold text-sm hover:bg-slate-50 transition-all shadow-xs"
                >
                  How It Works
                </a>
              </div>

              {/* 3 Quick Value Badges */}
              <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 text-xs text-slate-500 font-medium">
                <div>
                  <span className="block font-bold text-slate-900 text-sm mb-0.5">Authenticity</span>
                  Verify genuine records
                </div>
                <div>
                  <span className="block font-bold text-slate-900 text-sm mb-0.5">Batch Tracking</span>
                  Check production lots
                </div>
                <div>
                  <span className="block font-bold text-slate-900 text-sm mb-0.5">Safety Notices</span>
                  Instant recall warnings
                </div>
              </div>
            </div>

            {/* Right Column: Inspired by the real Flutter Mobile App Interface */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm">
                
                {/* Floating Decorative Badges */}
                <div className="absolute -top-3 -right-3 z-20 bg-white/95 backdrop-blur-sm px-3.5 py-2 rounded-xl shadow-lg border border-slate-200 flex items-center gap-2 text-xs font-bold text-slate-800">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#14B8A6]" />
                  <span>Verified Genuine</span>
                </div>

                <div className="absolute -bottom-4 -left-3 z-20 bg-white/95 backdrop-blur-sm px-3.5 py-2 rounded-xl shadow-lg border border-slate-200 flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <span className="text-brand font-bold">✓</span>
                  <span>Safety Alerts Active</span>
                </div>

                {/* Smartphone Device Mockup */}
                <div className="bg-slate-900 rounded-[42px] p-3.5 shadow-2xl border-4 border-slate-800 relative shadow-[0_25px_60px_-15px_rgba(15,23,42,0.3)]">
                  {/* Smartphone Speaker & Camera Notch */}
                  <div className="h-4 w-28 bg-slate-800/90 rounded-full mx-auto mb-2.5 flex items-center justify-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                    <span className="h-1.5 w-6 rounded-full bg-slate-700" />
                  </div>
                  
                  {/* Phone Screen Canvas */}
                  <div className="bg-slate-950 rounded-[30px] p-3.5 space-y-3 text-left overflow-hidden border border-slate-800/80">
                    
                    {/* App Header Inside Phone */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/70">
                      <div className="flex items-center gap-2">
                        <LogoMark className="h-6 w-6" />
                        <span className="font-extrabold text-xs text-white tracking-tight">MedScan Pro</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/30 uppercase tracking-wide">
                        Scanner Active
                      </span>
                    </div>

                    {/* Realistic Camera Viewport */}
                    <div className="relative h-52 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-800">
                      {/* Ambient Soft Radial Glow */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,184,166,0.12),transparent_70%)] pointer-events-none" />

                      {/* Medicine Packaging Carton (Sample Product) */}
                      <div className="w-52 bg-white rounded-xl shadow-lg border border-slate-200/80 p-3 relative overflow-hidden select-none">
                        {/* Color Accent Band */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#075A70] to-[#14B8A6]" />
                        
                        <div className="flex items-start justify-between gap-2 pt-0.5">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-[#075A70] block">
                              Prescription Medicine
                            </span>
                            <div className="text-xs font-black text-slate-900 leading-tight">
                              Amoxicillin
                            </div>
                            <div className="text-[10px] font-semibold text-teal-600">
                              500mg Capsules
                            </div>
                            <div className="text-[8px] text-slate-400 mt-1">
                              Apex Pharma Labs Ltd.
                            </div>
                          </div>

                          {/* DataMatrix / QR Code on Packaging */}
                          <div className="p-1 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center shrink-0">
                            <svg className="w-10 h-10 text-slate-900" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                              {/* QR Finder Corners */}
                              <path d="M2 2h6v6H2V2zm2 2v2h2V4H4zM2 16h6v6H2v-6zm2 2v2h2v-2H4zM16 2h6v6h-6V2zm2 2v2h2V4h-2z" />
                              {/* Central & Side Data Modules */}
                              <rect x="4.5" y="4.5" width="1" height="1" />
                              <rect x="18.5" y="4.5" width="1" height="1" />
                              <rect x="4.5" y="18.5" width="1" height="1" />
                              <path d="M10 2h2v2h-2zm3 0h1v4h-1zm2 3h2v2h-2zm-5 2h2v2h-2zm6 2h1v3h-1zm-7 1h3v2h-3zm-7 2h2v1H2zm4 0h2v3H6zm8 0h3v1h-3zm-3 2h2v3h-2zm5 1h2v3h-2zm-6 2h2v1h-2zm-7 1h3v2H3zm6 0h2v2H9zm10 0h2v2h-2z" />
                            </svg>
                          </div>
                        </div>

                        {/* Packaging Batch & Expiry Footer */}
                        <div className="mt-2 pt-1.5 border-t border-dashed border-slate-200 flex items-center justify-between text-[8px] font-mono text-slate-500">
                          <span>LOT: B-AUG-2026-QR</span>
                          <span>EXP: 01/2028</span>
                        </div>
                      </div>

                      {/* Camera Viewfinder Reticle with Glowing Corners */}
                      <div className="absolute inset-4 pointer-events-none flex items-center justify-center">
                        <div className="w-48 h-40 relative rounded-xl border border-teal-400/20">
                          {/* 4 Glowing Corner Brackets */}
                          <div className="absolute -top-1 -left-1 w-5 h-5 border-t-2 border-l-2 border-[#14B8A6] rounded-tl shadow-[0_0_8px_rgba(20,184,166,0.7)]" />
                          <div className="absolute -top-1 -right-1 w-5 h-5 border-t-2 border-r-2 border-[#14B8A6] rounded-tr shadow-[0_0_8px_rgba(20,184,166,0.7)]" />
                          <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-2 border-l-2 border-[#14B8A6] rounded-bl shadow-[0_0_8px_rgba(20,184,166,0.7)]" />
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-2 border-r-2 border-[#14B8A6] rounded-br shadow-[0_0_8px_rgba(20,184,166,0.7)]" />

                          {/* Subtle Animated Vertical Scanning Line */}
                          <div className="absolute inset-x-1 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#14B8A6] to-transparent shadow-[0_0_10px_2px_rgba(20,184,166,0.85)] animate-scan" />
                        </div>
                      </div>

                      {/* Floating Scan Status Pill */}
                      <div className="absolute bottom-2.5 inset-x-0 flex justify-center pointer-events-none">
                        <div className="px-3 py-1 rounded-full bg-slate-900/90 backdrop-blur-md border border-teal-500/30 shadow-lg flex items-center gap-2 text-[10px] font-medium text-slate-200">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#14B8A6]" />
                          </span>
                          <span>Scanning medicine code...</span>
                        </div>
                      </div>
                    </div>

                    {/* Verified Result Card (Fictional Sample Preview) */}
                    <div className="p-3 bg-white rounded-2xl border border-slate-200/90 shadow-sm space-y-2 text-left">
                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
                          <span>Verified Genuine</span>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          Sample Preview
                        </span>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-slate-900 leading-tight">
                          Amoxicillin 500mg Capsules
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Apex Pharma Labs Ltd. • Fictional Record
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px]">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-semibold">Batch / Lot</span>
                          <span className="font-mono font-semibold text-slate-800">B-AUG-2026-QR</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-semibold">Expiry Date</span>
                          <span className="font-mono font-semibold text-slate-800">01/2028</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-semibold">Max Price</span>
                          <span className="font-semibold text-slate-800">PKR 450</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-semibold">Safety Status</span>
                          <span className="font-semibold text-teal-600">Safe & Active</span>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. HOW MEDSCAN PRO WORKS (4 SIMPLE STEPS) */}
      <section id="how-it-works" className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#075A70] block mb-2">
              Simple Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              How MedScan Pro Works
            </h2>
            <p className="text-base text-slate-600 mt-3 leading-relaxed">
              A straightforward process connecting medicine manufacturers, reviewers, and consumers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div className="p-6 rounded-2xl bg-[#F4F9F9] border border-[#BCE4E8] space-y-3 shadow-xs">
              <div className="h-10 w-10 rounded-xl bg-[#075A70] text-white font-black text-sm flex items-center justify-center shadow-xs">
                01
              </div>
              <h3 className="text-base font-bold text-slate-900">Add Medicine Details</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Pharmaceutical companies submit medicine information through a simple guided form.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F4F9F9] border border-[#BCE4E8] space-y-3 shadow-xs">
              <div className="h-10 w-10 rounded-xl bg-[#075A70] text-white font-black text-sm flex items-center justify-center shadow-xs">
                02
              </div>
              <h3 className="text-base font-bold text-slate-900">Review and Approve</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Authorized administrators review the submission and verify statutory pricing information.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F4F9F9] border border-[#BCE4E8] space-y-3 shadow-xs">
              <div className="h-10 w-10 rounded-xl bg-[#075A70] text-white font-black text-sm flex items-center justify-center shadow-xs">
                03
              </div>
              <h3 className="text-base font-bold text-slate-900">Manage Batches</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Approved medicine records are linked to production batches with serialized barcodes.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F4F9F9] border border-[#BCE4E8] space-y-3 shadow-xs">
              <div className="h-10 w-10 rounded-xl bg-[#08A7B5] text-white font-black text-sm flex items-center justify-center shadow-xs">
                04
              </div>
              <h3 className="text-base font-bold text-slate-900">Verify Information</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Consumers check available medicine and batch details through the mobile app camera.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 4. KEY FEATURES (REAL CAPABILITIES ONLY) */}
      <section id="features" className="py-20 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#075A70] block mb-2">
              Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Built for Medicine Safety
            </h2>
            <p className="text-base text-slate-700 mt-3 leading-relaxed">
              Core tools designed to keep pharmaceutical records accurate and patients informed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 hover:shadow-md transition">
              <div className="w-11 h-11 rounded-xl bg-[#EBF7F9] text-[#075A70] flex items-center justify-center shrink-0 border border-[#BCE4E8]">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-slate-900">Medicine Verification</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Check available medicine and batch records against registered product information.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 hover:shadow-md transition">
              <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#08A7B5] flex items-center justify-center shrink-0 border border-teal-200">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-slate-900">Batch Tracking</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Manage production batches, manufacturing dates, and expiration timelines in real time.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 hover:shadow-md transition">
              <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-200">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-slate-900">Safety Alerts</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Stay updated on product recalls and safety notices with immediate public notifications.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 hover:shadow-md transition">
              <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0 border border-purple-200">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-slate-900">Secure Portals</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Protected, role-segregated workspaces for pharmaceutical companies and administrators.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 5. TWO PROFESSIONAL PORTALS */}
      <section id="portals" className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#075A70] block mb-2">
              Workspaces
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Two Professional Portals
            </h2>
            <p className="text-base text-slate-700 mt-3 leading-relaxed">
              Tailored interfaces designed for pharmaceutical companies and regulatory administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Company Portal */}
            <div className="p-8 sm:p-10 rounded-3xl bg-[#F4F9F9] border border-[#BCE4E8] flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#075A70] block">
                  For Pharmaceutical Companies
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950">
                  Company Portal
                </h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  Submit medicine information, manage medicine records, track review status, and register production batches.
                </p>
                <ul className="space-y-2 text-sm text-slate-700 pt-2">
                  <li className="flex items-center gap-2">
                    <span className="text-brand font-bold">✓</span>
                    <span>Submit new medicine formulations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-brand font-bold">✓</span>
                    <span>Track administrative review and approval</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-brand font-bold">✓</span>
                    <span>Link production batches with packaging barcodes</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 border-t border-[#BCE4E8]/70 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  href="/login?redirect=/company/dashboard"
                  className="inline-flex justify-center items-center px-6 py-3 rounded-xl bg-[#075A70] hover:bg-[#054455] text-white text-sm font-bold shadow-sm transition"
                >
                  Open Company Portal →
                </Link>
                <Link
                  href="/register"
                  className="inline-flex justify-center items-center px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-[#075A70] text-sm font-bold border border-[#075A70]/30 shadow-xs hover:border-[#075A70] transition"
                >
                  Register Your Company
                </Link>
              </div>
            </div>

            {/* Admin Portal */}
            <div className="p-8 sm:p-10 rounded-3xl bg-slate-900 text-white border border-slate-800 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-400 block">
                  For Administrators
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white">
                  Admin Portal
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Review medicine submissions, approve or reject records, manage safety workflows, and inspect audit activity.
                </p>
                <ul className="space-y-2 text-sm text-slate-300 pt-2">
                  <li className="flex items-center gap-2">
                    <span className="text-teal-400 font-bold">✓</span>
                    <span>Review pending medicine submissions</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-teal-400 font-bold">✓</span>
                    <span>Approve or reject records with review notes</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-teal-400 font-bold">✓</span>
                    <span>Broadcast safety alerts and manage recalls</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 border-t border-slate-800">
                <Link
                  href="/login?redirect=/admin"
                  className="inline-flex px-6 py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm font-bold shadow-sm transition"
                >
                  Open Admin Portal →
                </Link>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 6. MOBILE MEDICINE VERIFICATION */}
      <section id="mobile" className="py-20 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs font-bold uppercase tracking-wider text-[#075A70] block">
                Consumer Mobile App
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
                Mobile Medicine Verification
              </h2>
              <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
                The companion mobile application provides quick point-of-sale verification for consumers and healthcare professionals.
              </p>

              <div className="space-y-3 text-sm text-slate-700">
                <div className="flex items-start gap-3 p-3.5 bg-white rounded-xl border border-slate-200">
                  <span className="h-6 w-6 rounded-full bg-[#EBF7F9] text-brand font-bold flex items-center justify-center shrink-0 text-xs">1</span>
                  <span>Scan or enter medicine and batch barcode details using your phone camera.</span>
                </div>
                <div className="flex items-start gap-3 p-3.5 bg-white rounded-xl border border-slate-200">
                  <span className="h-6 w-6 rounded-full bg-[#EBF7F9] text-brand font-bold flex items-center justify-center shrink-0 text-xs">2</span>
                  <span>Check available batch details, manufacturing dates, and pricing information.</span>
                </div>
                <div className="flex items-start gap-3 p-3.5 bg-white rounded-xl border border-slate-200">
                  <span className="h-6 w-6 rounded-full bg-[#EBF7F9] text-brand font-bold flex items-center justify-center shrink-0 text-xs">3</span>
                  <span>View recall notices and safety updates before purchasing medications.</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-md space-y-4 max-w-sm w-full">
                <div className="flex items-center gap-3">
                  <LogoMark className="h-10 w-10 shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">MedScan Pro App</h4>
                    <p className="text-xs text-slate-500">Medicine Verification Scanner</p>
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  <div className="font-semibold text-slate-800">Available Features:</div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Barcode & QR code scanner</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Batch status lookups</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Safety recall warnings</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 7. YOUR DATA, PROTECTED */}
      <section id="security" className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#075A70] block mb-2">
              Data Protection
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Your Data, Protected
            </h2>
            <p className="text-base text-slate-600 mt-3 leading-relaxed">
              Designed with strict security controls to protect company records and maintain accountability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="p-6 rounded-2xl bg-[#F4F9F9] border border-[#BCE4E8] space-y-2">
              <h3 className="font-bold text-slate-900 text-base">Role-Based Access</h3>
              <p className="text-slate-600 leading-relaxed">
                Strict permissions separate pharmaceutical company accounts from administrative review teams.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F4F9F9] border border-[#BCE4E8] space-y-2">
              <h3 className="font-bold text-slate-900 text-base">Isolated Workspaces</h3>
              <p className="text-slate-600 leading-relaxed">
                Each company operates in a private, isolated workspace to prevent unauthorized access.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F4F9F9] border border-[#BCE4E8] space-y-2">
              <h3 className="font-bold text-slate-900 text-base">Audit Logging</h3>
              <p className="text-slate-600 leading-relaxed">
                Submissions, approvals, and batch status changes are logged to maintain traceability.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 8. MINIMAL ELEGANT FOOTER */}
      <footer className="mt-auto bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <LogoMark className="h-9 w-9 shrink-0" />
              <div>
                <Wordmark />
                <p className="text-xs text-slate-500 mt-0.5">
                  Medicine verification and pharmaceutical management platform.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-600">
              <a href="#features" className="hover:text-[#075A70] transition">Features</a>
              <a href="#how-it-works" className="hover:text-[#075A70] transition">How It Works</a>
              <Link href="/login?redirect=/company/dashboard" className="hover:text-[#075A70] transition">Company Portal</Link>
              <Link href="/login?redirect=/admin" className="hover:text-[#075A70] transition">Admin Portal</Link>
              <Link href="/login" className="hover:text-[#075A70] transition">Sign In</Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              MedScan Pro — Built for medicine authenticity and pharmaceutical safety.
            </p>
            <p className="font-mono text-[11px]">
              © 2026 MedScan Pro. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
