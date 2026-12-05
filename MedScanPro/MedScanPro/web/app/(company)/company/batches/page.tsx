'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

export default function BatchesListingPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'active' | 'pending' | 'recalled'>('ALL');
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/company/batches')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.batches && Array.isArray(data.batches)) {
          setBatches(data.batches);
        }
      })
      .catch((err) => console.error('Failed to load company batches', err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = batches.filter((b) => {
    const matchesSearch =
      (b.batchNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.medicineName || '').toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Production Batches
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Register production lots, track expiry schedules, and verify consumer QR scan activity.
          </p>
        </div>
        <Link href="/company/batches/new">
          <Button variant="primary" className="bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold shadow-xs">
            + Register New Batch
          </Button>
        </Link>
      </div>

      <Card>
        {/* Search & Status Filters */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="w-full max-w-sm">
            <Input
              placeholder="Search by batch number or medicine..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded-xl border-slate-200 text-xs"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {(['ALL', 'active', 'pending', 'recalled'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-teal-50 text-teal-700 border border-teal-300 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {status === 'ALL' ? 'All Batches' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Batches Table */}
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Loading production batches...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            <p className="font-semibold text-slate-700 text-sm">No batches found</p>
            <p className="mt-1">Register a production lot to activate verification codes for mobile scanning.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-800">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Batch Number</th>
                  <th className="px-4 py-3">Medicine</th>
                  <th className="px-4 py-3">Mfg. Date</th>
                  <th className="px-4 py-3">Expiry Date</th>
                  <th className="px-4 py-3">Identifiers</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5 font-bold font-mono text-slate-900">{item.batchNumber}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 font-semibold">{item.medicineName}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {item.manufacturingDate ? item.manufacturingDate.slice(0, 10) : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {item.expiryDate ? item.expiryDate.slice(0, 10) : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-900">
                      {Number(item.identifiersCount || 0).toLocaleString()} units
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          item.status === 'active'
                            ? 'success'
                            : item.status === 'recalled'
                            ? 'danger'
                            : 'warning'
                        }
                        className="text-[11px] font-semibold"
                      >
                        {item.status ? item.status.toUpperCase() : 'PENDING'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/company/safety/recalls/new?batchId=${item.id}`}
                        className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline"
                      >
                        Report Safety Issue
                      </Link>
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
