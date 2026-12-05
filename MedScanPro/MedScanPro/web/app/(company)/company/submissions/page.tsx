'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function SubmissionsTrackingCenterPage() {
  const [filterType, setFilterType] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const submissions = [
    {
      id: 'sub_1',
      type: 'MEDICINE',
      title: 'Amoxicillin 500mg Capsule',
      submittedAt: '2026-11-10',
      status: 'approved',
      reviewerNote: 'All statutory formulation standards verified.',
    },
    {
      id: 'sub_2',
      type: 'PRICE',
      title: 'Amoxicillin 500mg Price: PKR 385.00',
      submittedAt: '2026-11-12',
      status: 'pending',
      reviewerNote: 'Awaiting gazette price confirmation.',
    },
    {
      id: 'sub_3',
      type: 'BATCH',
      title: 'Batch B-CIP-2026-04 (850 identifiers)',
      submittedAt: '2026-11-13',
      status: 'pending',
      reviewerNote: 'Automated QR checksum validation in progress.',
    },
    {
      id: 'sub_4',
      type: 'RECALL',
      title: 'Batch B-AMX-2025-09 Recall',
      submittedAt: '2026-10-14',
      status: 'approved',
      reviewerNote: 'Critical safety alert dispatched to mobile apps.',
    },
  ];

  const filtered = submissions.filter((s) => {
    if (filterType !== 'ALL' && s.type !== filterType) return false;
    if (filterStatus !== 'ALL' && s.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Submission Center
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Unified pipeline monitoring for all medicine records, pricing proposals, and batch registrations.
        </p>
      </div>

      <Card>
        {/* Filter controls */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Type:</span>
            {['ALL', 'MEDICINE', 'PRICE', 'BATCH', 'RECALL'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  filterType === type
                    ? 'bg-teal-50 text-teal-700 border border-teal-300 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status:</span>
            {['ALL', 'pending', 'approved'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  filterStatus === status
                    ? 'bg-teal-50 text-teal-700 border border-teal-300 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {status.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Submissions table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Submission Details</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Reviewer Notes</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                      {item.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">{item.title}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={item.status === 'approved' ? 'success' : 'warning'} className="text-[10px]">
                      {item.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{item.reviewerNote}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{item.submittedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
