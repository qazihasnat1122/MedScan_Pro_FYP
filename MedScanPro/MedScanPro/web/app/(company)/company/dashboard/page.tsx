'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface DashboardStats {
  approvedMedicines: number;
  pendingMedicines: number;
  totalBatches: number;
  pendingBatches: number;
  pendingPrices: number;
  totalRecalls: number;
}

export default function CompanyDashboardPage() {
  const [companyName, setCompanyName] = useState<string>('Pharmaceutical Partner');
  const [stats, setStats] = useState<DashboardStats>({
    approvedMedicines: 0,
    pendingMedicines: 0,
    totalBatches: 0,
    pendingBatches: 0,
    pendingPrices: 0,
    totalRecalls: 0,
  });
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/company/dashboard')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.company?.name) {
          setCompanyName(data.company.name);
        }
        if (data?.stats) {
          setStats(data.stats);
        }
        if (data?.recentSubmissions && Array.isArray(data.recentSubmissions)) {
          setRecentSubmissions(data.recentSubmissions);
        }
      })
      .catch((err) => console.error('Dashboard stats fetch failed', err))
      .finally(() => setLoading(false));
  }, []);

  // Prominent Pastel KPI Cards matching the approved Admin styling
  const statCards = [
    {
      label: 'Approved Medicines',
      value: stats.approvedMedicines,
      helper: 'Active in consumer verification catalog',
      status: stats.approvedMedicines > 0 ? 'Approved' : 'Zero',
      statusVariant: 'success',
      cardBg: 'bg-emerald-50/70 border-emerald-200 hover:border-emerald-300 hover:shadow-emerald-500/10',
      iconBg: 'bg-emerald-100 text-emerald-600',
      numColor: 'text-emerald-950',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Pending Medicine Reviews',
      value: stats.pendingMedicines,
      helper: 'Awaiting regulatory verification',
      status: stats.pendingMedicines > 0 ? 'Pending' : 'Zero',
      statusVariant: stats.pendingMedicines > 0 ? 'warning' : 'neutral',
      cardBg: 'bg-amber-50/70 border-amber-200 hover:border-amber-300 hover:shadow-amber-500/10',
      iconBg: 'bg-amber-100 text-amber-600',
      numColor: 'text-amber-950',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Registered Batches',
      value: stats.totalBatches,
      helper: 'Production lots with verifiable QR codes',
      status: stats.totalBatches > 0 ? 'Active' : 'Zero',
      statusVariant: stats.totalBatches > 0 ? 'info' : 'neutral',
      cardBg: 'bg-indigo-50/70 border-indigo-200 hover:border-indigo-300 hover:shadow-indigo-500/10',
      iconBg: 'bg-indigo-100 text-indigo-600',
      numColor: 'text-indigo-950',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
    {
      label: 'Pending Batches',
      value: stats.pendingBatches,
      helper: 'Production lots in approval queue',
      status: stats.pendingBatches > 0 ? 'Pending' : 'Zero',
      statusVariant: stats.pendingBatches > 0 ? 'warning' : 'neutral',
      cardBg: 'bg-cyan-50/70 border-cyan-200 hover:border-cyan-300 hover:shadow-cyan-500/10',
      iconBg: 'bg-cyan-100 text-cyan-700',
      numColor: 'text-cyan-950',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
    },
    {
      label: 'Pending Price Reviews',
      value: stats.pendingPrices,
      helper: 'Price proposals under regulatory review',
      status: stats.pendingPrices > 0 ? 'Pending' : 'Zero',
      statusVariant: stats.pendingPrices > 0 ? 'warning' : 'neutral',
      cardBg: 'bg-brand-soft border-[#BCE4E8] hover:border-brand/40 hover:shadow-brand/10',
      iconBg: 'bg-white text-brand',
      numColor: 'text-brand',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Safety Alerts & Recalls',
      value: stats.totalRecalls,
      helper: 'Product recall filings',
      status: stats.totalRecalls > 0 ? 'Attention' : 'Zero',
      statusVariant: stats.totalRecalls > 0 ? 'danger' : 'neutral',
      cardBg: 'bg-rose-50/70 border-rose-200 hover:border-rose-300 hover:shadow-rose-500/10',
      iconBg: 'bg-rose-100 text-rose-600',
      numColor: 'text-rose-950',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-sans">
      {/* 1. Header Banner */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 text-slate-900 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-xs font-semibold mb-3">
            <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
            <span>{companyName}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Company Dashboard
          </h2>
          <p className="text-slate-500 text-sm mt-1 max-w-xl leading-relaxed">
            Manage your medicines, submit new formulations for regulatory approval, register production batches, and monitor consumer safety.
          </p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-3">
          <Link href="/company/medicines/new">
            <Button variant="primary" className="bg-brand hover:bg-[#054455] text-white font-bold shadow-xs">
              + Submit Medicine
            </Button>
          </Link>
          <Link href="/company/batches/new">
            <Button variant="secondary" className="font-bold">
              + Register Batch
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Prominent Pastel KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {statCards.map((item, index) => (
          <div
            key={index}
            className={`p-6 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 shadow-xs ${item.cardBg}`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                {item.label}
              </span>
              <Badge variant={item.statusVariant as any} className="text-[11px] font-semibold py-0.5 px-2">
                {item.status}
              </Badge>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className={`text-3xl sm:text-4xl font-black tracking-tight ${item.numColor}`}>
                {loading ? '—' : item.value}
              </span>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}>
                {item.icon}
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-600 font-medium">{item.helper}</p>
          </div>
        ))}
      </div>

      {/* 3. Recent Submissions & Quick Actions (Content-Driven Height) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Recent Submissions List */}
        <Card
          title="Recent Medicine Submissions"
          action={
            <Link
              href="/company/medicines"
              className="text-xs font-bold text-brand hover:underline"
            >
              View Full Catalog →
            </Link>
          }
          className="lg:col-span-2"
        >
          {recentSubmissions.length === 0 ? (
            <div className="text-center py-10 text-slate-600 text-xs">
              <p className="font-semibold text-slate-800 text-sm">No recent submissions found</p>
              <p className="mt-1">Submit your first medicine formulation to begin the approval process.</p>
              <Link href="/company/medicines/new" className="inline-block mt-4">
                <Button variant="primary" size="sm" className="bg-brand hover:bg-[#054455]">
                  + Submit New Medicine
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-800">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Medicine & Brand</th>
                    <th className="px-4 py-3">Generic (INN)</th>
                    <th className="px-4 py-3">Price (PKR)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Catalog</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentSubmissions.map((med) => (
                    <tr key={med.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{med.medicineName}</p>
                        <p className="text-xs text-slate-600">Brand: {med.brandName || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">{med.genericName}</td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-slate-900">
                        Rs. {Number(med.referencePrice || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            med.status === 'approved'
                              ? 'success'
                              : med.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                          }
                          className="text-[11px] font-semibold"
                        >
                          {med.status ? med.status.toUpperCase() : 'PENDING'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href="/company/medicines"
                          className="text-xs font-bold text-brand hover:underline"
                        >
                          View in Catalog →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Quick Workflows & Security Scoping */}
        <div className="space-y-6 lg:col-span-1">
          <Card title="Quick Actions">
            <div className="space-y-3">
              <Link
                href="/company/medicines/new"
                className="p-3.5 rounded-xl border border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 transition block group"
              >
                <div className="font-bold text-slate-900 group-hover:text-teal-700 text-xs mb-0.5 flex items-center justify-between">
                  <span>Submit Medicine</span>
                  <span className="text-teal-600">→</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Register formulations with strength, dosage, and price for DRAP verification.
                </p>
              </Link>

              <Link
                href="/company/batches/new"
                className="p-3.5 rounded-xl border border-slate-200 hover:border-brand/40 hover:bg-brand-soft/40 transition block group"
              >
                <div className="font-bold text-slate-900 group-hover:text-brand text-xs mb-0.5 flex items-center justify-between">
                  <span>Register Production Batch</span>
                  <span className="text-brand">→</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Enter manufacturing and expiry dates to generate verifiable QR scan arrays.
                </p>
              </Link>

              <Link
                href="/company/prices"
                className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition block group"
              >
                <div className="font-bold text-slate-900 group-hover:text-indigo-700 text-xs mb-0.5 flex items-center justify-between">
                  <span>Update Medicine Price</span>
                  <span className="text-indigo-600">→</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Submit retail ceiling price adjustments with official gazette justifications.
                </p>
              </Link>

              <Link
                href="/company/safety"
                className="p-3.5 rounded-xl border border-slate-200 hover:border-rose-400 hover:bg-rose-50/40 transition block group"
              >
                <div className="font-bold text-slate-900 group-hover:text-rose-700 text-xs mb-0.5 flex items-center justify-between">
                  <span>Report Safety Issue</span>
                  <span className="text-rose-600">→</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Initiate batch recalls and issue safety notices to consumers.
                </p>
              </Link>
            </div>
          </Card>

          <Card title="Organization Security">
            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="p-3 bg-teal-50/70 border border-teal-200/80 rounded-xl text-teal-950">
                <span className="font-bold text-teal-900 block mb-0.5">Company Isolation Active</span>
                Your portal session is isolated to {companyName}. Only your authorized officers can view these records.
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600">
                <span className="font-bold text-slate-900 block mb-0.5">Mobile Sync Ready</span>
                All approved medicines and batches immediately synchronize with the mobile scanner app.
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
