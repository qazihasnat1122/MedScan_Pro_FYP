'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogoMark } from '@/components/ui/Logo';
import { Badge } from '@/components/ui/Badge';
import { SignOutButton } from '@/components/auth/SignOutButton';

interface CompanyPortalLayoutProps {
  children: React.ReactNode;
}

export default function CompanyShell({ children }: CompanyPortalLayoutProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [companyName, setCompanyName] = useState<string>('Pharmaceutical Partner');
  const [userEmail, setUserEmail] = useState<string>('');
  const [companyRole, setCompanyRole] = useState<string>('');
  const [companyStatus, setCompanyStatus] = useState<string>('approved');
  const [statusReason, setStatusReason] = useState<string>('');

  useEffect(() => {
    // 1. Fetch user session for role and email
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.email) {
          setUserEmail(data.user.email);
        }
        if (data?.user?.companyRole) {
          const roleMap: Record<string, string> = {
            company_owner: 'Company Owner',
            company_admin: 'Company Admin',
            regulatory_officer: 'Regulatory Officer',
            quality_officer: 'Quality Officer',
            viewer: 'Viewer',
          };
          setCompanyRole(roleMap[data.user.companyRole] || data.user.companyRole);
        } else if (data?.user?.platformRole === 'admin' || data?.user?.platformRole === 'super_admin') {
          setCompanyRole('Platform Administrator');
        } else if (data?.user?.platformRole) {
          setCompanyRole(data.user.platformRole);
        }
      })
      .catch(() => {});

    // 2. Fetch company profile for real corporate name & accreditation status
    fetch('/api/companies')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.company?.companyName) {
          setCompanyName(data.company.companyName);
        } else if (data?.company?.name) {
          setCompanyName(data.company.name);
        }
        if (data?.company?.status) {
          setCompanyStatus(data.company.status);
        }
        if (data?.company?.statusReason) {
          setStatusReason(data.company.statusReason);
        }
      })
      .catch(() => {});
  }, []);

  const navigation = [
    {
      name: 'Dashboard',
      href: '/company/dashboard',
      icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
    },
    {
      name: 'Medicines',
      href: '/company/medicines',
      icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z',
    },
    {
      name: 'Submit Medicine',
      href: '/company/medicines/new',
      icon: 'M12 4v16m8-8H4',
    },
    {
      name: 'Batches',
      href: '/company/batches',
      icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01',
    },
    {
      name: 'Register Batch',
      href: '/company/batches/new',
      icon: 'M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      name: 'Prices',
      href: '/company/prices',
      icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      name: 'Safety & Recalls',
      href: '/company/safety',
      icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
    },
    {
      name: 'Submission Center',
      href: '/company/submissions',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    },
    {
      name: 'Team Members',
      href: '/company/team',
      icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
    },
    {
      name: 'Company Profile',
      href: '/company/profile',
      icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
    },
    {
      name: 'Settings',
      href: '/company/settings',
      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
    },
  ];

  const currentNav = navigation.find((item) =>
    item.href === '/company/dashboard' ? pathname === '/company/dashboard' : pathname.startsWith(item.href)
  );
  const pageTitle = currentNav?.name || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-slate-200/90 fixed inset-y-0 z-30 overflow-x-hidden shadow-xs">
        {/* Brand Header */}
        <div className="h-16 flex items-center px-5 border-b border-slate-100 gap-3">
          <LogoMark className="h-8 w-8 shrink-0" />
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-black text-slate-900 text-base tracking-tight truncate">
                MedScan <span className="text-brand-light">Pro</span>
              </span>
              <span className="text-[10px] font-bold text-brand px-1.5 py-0.5 rounded-full bg-brand-soft border border-brand/20 uppercase tracking-wider">
                Pharma
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium truncate">Operations Workspace</span>
          </div>
        </div>

        {/* Dynamic Company Accreditation Card */}
        <div className="p-3 mx-3 my-2.5 bg-brand-soft rounded-xl border border-brand/20 shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-900 truncate" title={companyName}>
              {companyName}
            </span>
            {companyStatus === 'pending' && (
              <span className="text-[9px] font-bold text-amber-800 px-1.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 uppercase tracking-wider shrink-0">
                Pending Review
              </span>
            )}
            {companyStatus === 'rejected' && (
              <span className="text-[9px] font-bold text-rose-800 px-1.5 py-0.5 rounded-md bg-rose-100 border border-rose-300 uppercase tracking-wider shrink-0">
                Rejected
              </span>
            )}
            {companyStatus === 'suspended' && (
              <span className="text-[9px] font-bold text-slate-800 px-1.5 py-0.5 rounded-md bg-slate-200 border border-slate-300 uppercase tracking-wider shrink-0">
                Suspended
              </span>
            )}
            {companyStatus === 'approved' && (
              <span className="text-[9px] font-bold text-brand px-1.5 py-0.5 rounded-md bg-white border border-brand/20 uppercase tracking-wider shrink-0">
                Verified
              </span>
            )}
          </div>
          <p className="text-[10px] text-brand font-medium truncate">
            {companyStatus === 'approved' ? 'Licensed Manufacturer' : 'Accreditation Pending'}
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto overflow-x-hidden py-2">
          {navigation.map((item) => {
            const isActive =
              item.href === '/company/dashboard'
                ? pathname === '/company/dashboard'
                : pathname === item.href || (item.href !== '/company/medicines' && item.href !== '/company/batches' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`group flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
                  isActive
                    ? 'bg-brand-soft text-brand font-bold border border-brand/20 shadow-xs'
                    : 'text-slate-700 hover:text-brand hover:bg-slate-50'
                }`}
              >
                <span
                  className={`w-6 h-6 min-w-[24px] min-h-[24px] max-w-[24px] max-h-[24px] rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? 'bg-brand/10 text-brand'
                      : 'bg-slate-100/90 text-slate-500 group-hover:bg-brand/10 group-hover:text-brand'
                  }`}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="shrink-0 sidebar-icon"
                    style={{ width: '16px', height: '16px', minWidth: '16px', minHeight: '16px', maxWidth: '16px', maxHeight: '16px' }}
                  >
                    <path d={item.icon} />
                  </svg>
                </span>
                <span className="truncate">{item.name}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Company User Footer Card */}
        <div className="p-3.5 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-brand-soft text-brand flex items-center justify-center text-xs font-bold shrink-0 border border-brand/20">
              {companyName ? companyName.charAt(0).toUpperCase() : 'CO'}
            </div>
            <div className="text-xs min-w-0">
              <p className="font-bold text-slate-900 truncate" title={userEmail || 'User'}>
                {userEmail ? userEmail.split('@')[0] : '...'}
              </p>
              <p className="text-slate-400 text-[10px] truncate">{companyRole || '...'}</p>
            </div>
          </div>
          <SignOutButton />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand"
              aria-label="Toggle navigation drawer"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">
              Company Portal
            </span>
            <span className="text-slate-300 hidden sm:inline">/</span>
            <h1 className="text-sm font-black text-slate-900">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="success" className="py-1 px-3 text-[11px] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1.5" />
              {companyName}
            </Badge>
            <div className="hidden sm:block border-l border-slate-200 pl-3">
              <Link href="/" className="text-xs font-medium text-slate-500 hover:text-brand transition">
                Public Website ↗
              </Link>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex">
            <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r border-slate-200 z-50 p-4 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <LogoMark className="h-7 w-7" />
                  <div className="flex flex-col">
                    <span className="font-black text-slate-900 text-base">MedScan Pro</span>
                    <span className="text-[10px] text-brand font-semibold">{companyName}</span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100"
                  aria-label="Close navigation"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <nav className="mt-4 space-y-1.5 overflow-y-auto">
                {navigation.map((item) => {
                  const isActive =
                    item.href === '/company/dashboard'
                      ? pathname === '/company/dashboard'
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                        isActive
                          ? 'bg-brand-soft text-brand font-bold border border-brand/20 shadow-xs'
                          : 'text-slate-700 hover:text-brand hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-brand/10 text-brand' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="shrink-0"
                          style={{ width: '16px', height: '16px' }}
                        >
                          <path d={item.icon} />
                        </svg>
                      </span>
                      <span className="truncate">{item.name}</span>
                      {isActive && (
                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                      )}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium truncate">{userEmail}</span>
                <SignOutButton showText />
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
          {companyStatus === 'pending' && (
            <div className="bg-amber-50 border border-amber-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
              <div className="p-2 bg-amber-100 text-amber-800 rounded-xl shrink-0 mt-0.5">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-amber-950">
                    Registration Pending Regulatory Review
                  </h4>
                  <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[10px] font-bold">
                    DRAP Accreditation Queue
                  </span>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Your organization’s credentials have been submitted and are undergoing review by the Drug Regulatory Authority of Pakistan. While in pending status, your catalog is in read-only mode — new medicine submissions, batch registrations, and price proposals will unlock immediately upon regulatory approval.
                </p>
              </div>
            </div>
          )}

          {companyStatus === 'rejected' && (
            <div className="bg-rose-50 border border-rose-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
              <div className="p-2 bg-rose-100 text-rose-700 rounded-xl shrink-0 mt-0.5">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-rose-950">
                  Application Not Approved
                </h4>
                <p className="text-xs text-rose-800 leading-relaxed">
                  Your corporate accreditation was reviewed and declined by DRAP.
                  {statusReason ? ` Reason: "${statusReason}".` : ''} Please contact regulatory support for credential clarification.
                </p>
              </div>
            </div>
          )}

          {companyStatus === 'suspended' && (
            <div className="bg-slate-100 border border-slate-300 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
              <div className="p-2 bg-slate-200 text-slate-700 rounded-xl shrink-0 mt-0.5">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                  Manufacturing Account Suspended
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Your manufacturing authorization has been temporarily suspended by DRAP.
                  {statusReason ? ` Reason: "${statusReason}".` : ''} Active distribution and batch updates are paused.
                </p>
              </div>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
