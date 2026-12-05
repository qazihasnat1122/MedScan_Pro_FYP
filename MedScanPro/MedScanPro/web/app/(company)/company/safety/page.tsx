'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function SafetyAndRecallsPage() {
  const [filings, setFilings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/safety/recalls')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.recalls && Array.isArray(data.recalls)) {
          setFilings(data.recalls);
        }
      })
      .catch((err) => console.error('Failed to load company recalls', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Safety & Recalls
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            File urgent batch recalls and notify drug regulatory authorities of quality issues.
          </p>
        </div>
        <Link href="/company/safety/recalls/new">
          <Button variant="danger" className="font-bold shadow-xs">
            + File Batch Recall Request
          </Button>
        </Link>
      </div>

      {/* Safety Protocol Banner */}
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
        <svg className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <div className="text-xs text-amber-950 leading-relaxed">
          <span className="font-bold block mb-0.5">Recall Review Process</span>
          Company submissions stage recall requests for immediate regulatory review. Once approved and executed by administrators, official safety alerts are automatically dispatched to patients and consumers via the MedScan Pro mobile app.
        </div>
      </div>

      <Card title="Company Recall Filings History">
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Loading recall records...
          </div>
        ) : filings.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            <p className="font-semibold text-slate-700 text-sm">No safety recalls on file</p>
            <p className="mt-1">All your active batches are clear with no pending safety alerts.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-800">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Batch & Medicine</th>
                  <th className="px-4 py-3">Reported Reason</th>
                  <th className="px-4 py-3">Urgency</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date Filed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filings.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-bold font-mono text-slate-900">{item.batchNumber}</p>
                      <p className="text-xs text-slate-500">{item.medicineName}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 max-w-sm">{item.reason}</td>
                    <td className="px-4 py-3.5">
                      <Badge variant={item.urgency === 'HIGH' ? 'danger' : 'warning'} className="text-[10px]">
                        {item.urgency || 'NORMAL'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={item.status === 'executed' ? 'danger' : 'warning'}
                        className="text-[10px]"
                      >
                        {item.status === 'executed' ? 'RECALLED & BROADCAST' : 'PENDING REVIEW'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {item.createdAt ? item.createdAt.slice(0, 10) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
