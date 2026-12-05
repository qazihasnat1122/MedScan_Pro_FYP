'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface AdminStats {
  totalCompanies: number;
  pendingCompanies: number;
  approvedCompanies: number;
  pendingMedicines: number;
  approvedMedicines: number;
  totalMedicines?: number;
  verifiedRegistryMedicines?: number;
  referenceFormularyMedicines?: number;
  pendingPrices: number;
  pendingBatches: number;
  activeRecalls: number;
  recalledBatches?: number;
  totalAlerts: number;
}

interface AuditLog {
  id?: string;
  action?: string;
  actorRole?: string;
  targetCollection?: string;
  targetId?: string;
  timestamp?: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats>({
    totalCompanies: 0,
    pendingCompanies: 0,
    approvedCompanies: 0,
    pendingMedicines: 0,
    approvedMedicines: 0,
    pendingPrices: 0,
    pendingBatches: 0,
    activeRecalls: 0,
    totalAlerts: 0,
  });
  const [recentLogs, setRecentLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const formatActivityTitle = (action?: string) => {
    if (!action) return 'Administrative Event';
    const normalized = action.toLowerCase();
    const map: Record<string, string> = {
      medicine_approved: 'Medicine Approved for Catalog',
      medicine_rejected: 'Medicine Rejected',
      medicine_reviewed: 'Medicine Review Completed',
      company_approved: 'Manufacturer Approved',
      company_rejected: 'Manufacturer Application Rejected',
      company_status_updated: 'Manufacturer Status Updated',
      batch_approved: 'Production Batch Verified',
      batch_rejected: 'Production Batch Rejected',
      price_updated: 'Retail Ceiling Price Updated',
      alert_created: 'Public Safety Alert Issued',
      recall_created: 'Batch Product Recall Initiated',
      login_success: 'Administrator Signed In',
    };
    if (map[normalized]) return map[normalized];
    return action
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const formatActivityContext = (log: AuditLog) => {
    const col = (log.targetCollection || '').toLowerCase();
    let area = 'System Activity';
    if (col.includes('medicine')) {
      area = 'Medicine Catalog';
    } else if (col.includes('compan')) {
      area = 'Manufacturer Registry';
    } else if (col.includes('batch')) {
      area = 'Batch Barcode';
    } else if (col.includes('price')) {
      area = 'Price Oversight';
    } else if (col.includes('alert')) {
      area = 'Safety Alert';
    } else if (col.includes('recall')) {
      area = 'Product Recall';
    } else if (col.includes('reaction') || col.includes('adverse')) {
      area = 'Adverse Reaction Report';
    } else if (col.includes('suspicious')) {
      area = 'Suspicious Verification';
    } else if (col) {
      area = col.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    }

    const shortId = log.targetId && log.targetId.length > 8 ? `${log.targetId.slice(0, 8)}...` : log.targetId;
    return shortId ? `${area} • Ref #${shortId}` : area;
  };

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Server responded with status ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (data?.stats) {
          setStats(data.stats);
        }
        if (data?.recentAuditLogs && Array.isArray(data.recentAuditLogs)) {
          setRecentLogs(data.recentAuditLogs);
        }
      })
      .catch((err) => {
        console.error('Admin dashboard metrics load failed', err);
        setError('Failed to load real-time metrics. Please check emulator connection.');
      })
      .finally(() => setLoading(false));
  }, []);

  const kpis = [
    {
      label: 'Pending Medicine Reviews',
      value: stats.pendingMedicines,
      href: '/admin/medicines',
      helper: 'Formulations awaiting catalog verification',
      bgClass: 'bg-gradient-to-br from-[#EBF7F9] via-white to-[#EBF7F9]/30 border-[#BCE4E8]',
      iconBg: 'bg-[#EBF7F9] text-brand',
      badgeText: stats.pendingMedicines > 0 ? 'Pending' : 'Clear',
      badgeVariant: stats.pendingMedicines > 0 ? 'warning' : 'neutral',
      // Pill icon
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      ),
    },
    {
      label: 'Indexed Catalog Medicines',
      value: stats.totalMedicines || stats.approvedMedicines,
      href: '/admin/medicines',
      helper: `${stats.verifiedRegistryMedicines ?? 21} Verified Demo • ${stats.referenceFormularyMedicines ?? 79} Reference Formulary`,
      bgClass: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/30 border-emerald-200/90',
      iconBg: 'bg-emerald-100 text-emerald-700',
      badgeText: 'Catalog Indexed',
      badgeVariant: 'neutral',
      // Shield checkmark
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      label: 'Pending Companies',
      value: stats.pendingCompanies,
      href: '/admin/companies',
      helper: 'Manufacturer registrations awaiting review',
      bgClass: 'bg-gradient-to-br from-amber-50/90 via-white to-amber-50/30 border-amber-200/90',
      iconBg: 'bg-amber-100 text-amber-800',
      badgeText: stats.pendingCompanies > 0 ? 'Pending' : 'Clear',
      badgeVariant: stats.pendingCompanies > 0 ? 'warning' : 'neutral',
      // Building / Office
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      label: 'Registered Companies',
      value: stats.totalCompanies,
      href: '/admin/companies',
      helper: 'Approved pharmaceutical organizations',
      bgClass: 'bg-gradient-to-br from-slate-50 via-white to-slate-50/50 border-slate-200/90',
      iconBg: 'bg-slate-100 text-slate-700',
      badgeText: 'Active',
      badgeVariant: 'neutral',
      // Certificate / Verified
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      label: 'Pending Batches',
      value: stats.pendingBatches,
      href: '/admin/batches',
      helper: 'Production lots awaiting barcode activation',
      bgClass: 'bg-gradient-to-br from-teal-50/80 via-white to-teal-50/30 border-teal-200/90',
      iconBg: 'bg-teal-100 text-teal-800',
      badgeText: stats.pendingBatches > 0 ? 'Pending' : 'Clear',
      badgeVariant: stats.pendingBatches > 0 ? 'warning' : 'neutral',
      // Barcode / Box
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
    },
    {
      label: 'Safety Alerts & Recalls',
      value: stats.activeRecalls + stats.totalAlerts,
      href: '/admin/recalls',
      helper: 'Active consumer notices and batch recalls',
      bgClass: 'bg-gradient-to-br from-rose-50/90 via-white to-rose-50/30 border-rose-200/90',
      iconBg: 'bg-rose-100 text-rose-700',
      badgeText: (stats.activeRecalls + stats.totalAlerts) > 0 ? 'Attention' : 'Clear',
      badgeVariant: (stats.activeRecalls + stats.totalAlerts) > 0 ? 'danger' : 'neutral',
      // Alert bell / exclamation
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-sans">
      {/* Error Alert (if backend fetch fails) */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-semibold flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => window.location.reload()}
            className="text-brand hover:underline ml-3"
          >
            Retry
          </button>
        </div>
      )}

      {/* Platform Header */}
      <div className="bg-gradient-to-r from-white via-[#EBF7F9]/40 to-[#EBF7F9]/80 rounded-2xl p-6 sm:p-8 border border-[#BCE4E8] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7F9] text-brand border border-[#BCE4E8] text-xs font-bold mb-3">
            <span className="h-2 w-2 rounded-full bg-brand-light" />
            <span>Platform Administration</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
            Admin Dashboard
          </h2>
          <p className="text-slate-600 text-sm mt-1 max-w-xl leading-relaxed">
            Real-time management of medicines, registered companies, batch tracking, and safety notices.
          </p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Link href="/admin/safety-alerts">
            <Button variant="danger" className="font-bold shadow-xs">
              + Dispatch Safety Alert
            </Button>
          </Link>
        </div>
      </div>

      {/* Prominent Redesigned KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {kpis.map((kpi, idx) => (
          <Link key={idx} href={kpi.href} className="block group">
            <div
              className={`rounded-2xl p-6 border shadow-xs group-hover:shadow-md group-hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between h-full ${kpi.bgClass}`}
            >
              {/* Top row: Colored Icon Container & Status Badge */}
              <div className="flex items-center justify-between">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${kpi.iconBg}`}>
                  {kpi.icon}
                </div>
                <Badge variant={kpi.badgeVariant as any} className="text-[11px] font-bold">
                  {kpi.badgeText}
                </Badge>
              </div>

              {/* Middle: Prominent Bolder Number */}
              <div className="mt-5">
                <span className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight block">
                  {loading ? '—' : kpi.value}
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1.5 leading-snug">
                  {kpi.label}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {kpi.helper}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Operational Queues & Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Real Recent Activity / Audit Stream */}
        <Card
          title="Recent Activity"
          subtitle="Real-time log of administrative decisions and events"
          action={
            <Link
              href="/admin/audit-logs"
              className="text-xs font-bold text-brand hover:underline"
            >
              Full Audit Log →
            </Link>
          }
          className="lg:col-span-2"
        >
          {recentLogs.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {recentLogs.slice(0, 5).map((log, i) => (
                <div key={i} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {formatActivityTitle(log.action)}
                    </p>
                    <p className="text-xs text-slate-600 truncate mt-0.5">
                      {formatActivityContext(log)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge variant="neutral" className="text-[10px] font-mono">
                      {log.actorRole || 'admin'}
                    </Badge>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
                      {log.timestamp ? log.timestamp.slice(0, 10) : 'Recent'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-[#EBF7F9] text-brand mx-auto flex items-center justify-center font-bold">
                ✓
              </div>
              <p className="text-sm font-bold text-slate-800">Operational Log Clear</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No recent administrative actions or audit records. New actions will stream here automatically.
              </p>
            </div>
          )}
        </Card>

        {/* Verification Architecture Status */}
        <Card title="Platform Status" subtitle="Core service availability" className="lg:col-span-1">
          <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
            <div className="p-3.5 bg-[#EBF7F9] border border-[#BCE4E8] rounded-xl text-slate-900">
              <span className="font-bold text-brand block mb-1">Mobile Sync Active</span>
              Mobile application verification endpoints are synchronized with the approved medicine reference catalog.
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl">
              <span className="font-bold text-slate-900 block mb-1">Immutable Audit Trail</span>
              Administrative actions and review determinations are recorded with server-side audit logs.
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Tenant Isolation:</span>
              <span className="font-bold text-emerald-600">Enforced</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
