'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

export default function PricesListingPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [priceEntries, setPriceEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/prices/submissions')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.submissions && Array.isArray(data.submissions)) {
          setPriceEntries(data.submissions);
        }
      })
      .catch((err) => console.error('Failed to load company prices', err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = priceEntries.filter((p) =>
    (p.medicineName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Price Oversight & Revisions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Submit statutory price adjustments and review regulatory pricing history.
          </p>
        </div>
        <Link href="/company/prices/new">
          <Button variant="primary" className="bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold shadow-xs">
            + Propose Price Update
          </Button>
        </Link>
      </div>

      <Card>
        {/* Search */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="w-full max-w-sm">
            <Input
              placeholder="Search by medicine name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded-xl border-slate-200 text-xs"
            />
          </div>
          <div className="text-xs text-slate-500 font-medium">
            Regulated maximum consumer retail prices
          </div>
        </div>

        {/* Prices Table */}
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Loading pricing proposals...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            <p className="font-semibold text-slate-700 text-sm">No price proposals found</p>
            <p className="mt-1">Submit a proposed price adjustment to review regulatory compliance.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-800">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Medicine</th>
                  <th className="px-4 py-3">Current Price</th>
                  <th className="px-4 py-3">Proposed Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Submitted Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-slate-900">{item.medicineName}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      Rs. {Number(item.currentPrice || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-teal-700">
                      Rs. {Number(item.proposedPrice || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          item.status === 'approved'
                            ? 'success'
                            : item.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                        className="text-[10px]"
                      >
                        {item.status ? item.status.toUpperCase() : 'PENDING'}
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
