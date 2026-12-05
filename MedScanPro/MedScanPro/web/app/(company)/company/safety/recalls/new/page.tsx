'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function NewRecallRequestPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [targetCompanyId, setTargetCompanyId] = useState('comp_gs_pakistan');

  const [formData, setFormData] = useState({
    batchId: '',
    medicineId: '',
    reason: '',
  });

  useEffect(() => {
    const preselectedBatchId = searchParams.get('batchId');

    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.companyId) {
          setTargetCompanyId(data.user.companyId);
        }
      })
      .catch(() => { });

    fetch('/api/company/batches')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const activeBatches = (data?.batches || []).filter((b: any) => b.status === 'active');
        if (activeBatches.length > 0) {
          setBatches(activeBatches);
          const initialBatch = preselectedBatchId
            ? activeBatches.find((b: any) => b.id === preselectedBatchId) || activeBatches[0]
            : activeBatches[0];
          setFormData((prev) => ({
            ...prev,
            batchId: initialBatch.id,
            medicineId: initialBatch.medicineId,
          }));
        } else {
          setBatches([{ id: 'batch_pan_2026_01', batchNumber: 'B-PAN-2026', medicineName: 'Panadol 500mg Tablets', medicineId: 'med_panadol_500' }]);
          setFormData((prev) => ({ ...prev, batchId: 'batch_pan_2026_01', medicineId: 'med_panadol_500' }));
        }
      })
      .catch(() => { });
  }, [searchParams]);

  const handleBatchSelect = (batchId: string) => {
    const selected = batches.find((b) => b.id === batchId);
    setFormData((prev) => ({
      ...prev,
      batchId,
      medicineId: selected ? selected.medicineId : '',
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reason.trim()) {
      setError('Please provide a specific clinical or manufacturing defect reason.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/safety/recalls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          companyId: targetCompanyId,
          batchId: formData.batchId,
          medicineId: formData.medicineId,
          reason: formData.reason,
          urgency: 'HIGH',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Recall filing failed.');
      }

      router.push('/company/safety');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Recall request failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            File Batch Recall Request
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Submit a batch quarantine and safety review request.
          </p>
        </div>
        <Link href="/company/safety">
          <Button variant="secondary" size="sm">
            ← Back to Safety
          </Button>
        </Link>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-3">
          <svg className="w-5 h-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-semibold">{error}</span>
        </div>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Batch for Recall <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.batchId}
              onChange={(e) => handleBatchSelect(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.batchNumber} — {b.medicineName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Specific Defect / Justification <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="e.g. Dissolution test failure detected during routine stability testing. Secondary packaging discoloration."
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
            />
            <p className="text-[11px] text-slate-400 mt-1">Detail the clinical or manufacturing defect necessitating market withdrawal.</p>
          </div>

          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-950 text-xs">
            <span className="font-bold block mb-0.5">Critical Regulatory Action</span>
            Once filed, DRAP administrators will immediately review the request. If approved, consumer verification for this batch will display a WARNING alert.
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <Link href="/company/safety">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              variant="danger"
              disabled={submitting}
              className="font-bold shadow-xs"
            >
              {submitting ? 'Submitting Request...' : 'Submit Recall Request'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
