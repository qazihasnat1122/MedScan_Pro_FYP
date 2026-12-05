'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBatches = React.useCallback(async () => {
    try {
      const res = await fetch('/api/admin/batches/submissions');
      if (res.ok) {
        const data = await res.json();
        const submissions = (data.submissions || []).map((s: any) => ({
          id: s.id,
          batchNumber: s.batchNumber,
          medicineName: s.medicineName || 'Registered Medicine',
          companyName: s.companyName || s.companyId || 'Registered Manufacturer',
          mfgDate: s.manufacturingDate?.slice(0, 10) || '—',
          expDate: s.expiryDate?.slice(0, 10) || '—',
          identifiersCount: s.identifiers?.length || 0,
          status: s.status,
          isSubmission: true,
        }));

        const active = (data.active || []).map((b: any) => ({
          id: b.id,
          batchNumber: b.batchNumber,
          medicineName: b.medicineName || 'Approved Medicine',
          companyName: b.companyName || b.manufacturerId || 'Approved Manufacturer',
          mfgDate: b.manufacturingDate?.slice(0, 10) || '—',
          expDate: b.expiryDate?.slice(0, 10) || '—',
          identifiersCount: b.identifiers?.length || 0,
          status: b.status,
          isSubmission: false,
        }));

        const activeIds = new Set(active.map((b: any) => b.id));
        const pendingSubmissions = submissions.filter((s: any) => s.status !== 'approved' || !activeIds.has(s.id));

        setBatches([...pendingSubmissions, ...active]);
      }
    } catch (err) {
      console.error('Failed to load admin batches', err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  const handleApproveBatch = async (id: string) => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/batches/submissions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ submissionId: id, status: 'approved' }),
      });
      if (res.ok) {
        setBatches((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: 'active' } : b))
        );
      }
      fetchBatches();
    } catch (err) {
      console.error('Batch approval failed', err);
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = batches.filter((b) => {
    const term = searchTerm.toLowerCase();
    return (
      !term ||
      (b.batchNumber && b.batchNumber.toLowerCase().includes(term)) ||
      (b.medicineName && b.medicineName.toLowerCase().includes(term)) ||
      (b.companyName && b.companyName.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Batch Traceability & Serialization
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Oversight of registered manufacturer batch barcodes and anti-counterfeit QR code indexing.
          </p>
        </div>
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Search lot number or product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand shadow-xs transition"
          />
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto -mx-6 -my-6">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="px-6 py-3.5">Batch / Lot Number</th>
                <th className="px-6 py-3.5">Medicine Formulation</th>
                <th className="px-6 py-3.5">Manufacturer</th>
                <th className="px-6 py-3.5">Mfg. / Expiry</th>
                <th className="px-6 py-3.5">Barcodes Staged</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-brand-soft/40 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">{item.batchNumber}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-900">{item.medicineName}</td>
                    <td className="px-6 py-4 text-xs text-slate-600">{item.companyName}</td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {item.mfgDate} / {item.expDate}
                    </td>
                    <td className="px-6 py-4 text-xs font-mono font-semibold text-brand">
                      {item.identifiersCount} units
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          item.status === 'active' || item.status === 'approved'
                            ? 'success'
                            : item.status === 'recalled'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {item.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.status === 'pending' && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleApproveBatch(item.id)}
                          isLoading={actionLoading}
                        >
                          Approve Batch
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    <p className="font-semibold text-sm">No production batches found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchTerm ? 'No results matching search.' : 'All batch serialization queues are clear.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
