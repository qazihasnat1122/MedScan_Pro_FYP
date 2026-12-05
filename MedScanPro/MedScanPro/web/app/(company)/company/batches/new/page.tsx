'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function NewBatchRegistrationPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [approvedMedicines, setApprovedMedicines] = useState<any[]>([]);
  const [targetCompanyId, setTargetCompanyId] = useState('comp_gs_pakistan');

  const [formData, setFormData] = useState({
    batchNumber: '',
    medicineId: '',
    manufacturingDate: '',
    expiryDate: '',
    identifiersRaw: '',
  });

  useEffect(() => {
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.companyId) {
          setTargetCompanyId(data.user.companyId);
        }
      })
      .catch(() => {});

    fetch('/api/company/medicines')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const approved = (data?.medicines || []).filter((m: any) => m.status === 'approved');
        if (approved.length > 0) {
          setApprovedMedicines(approved);
          setFormData((prev) => ({
            ...prev,
            medicineId: prev.medicineId || approved[0].id,
          }));
        } else {
          setApprovedMedicines([{ id: 'med_panadol_500', medicineName: 'Panadol 500mg Tablets' }]);
          setFormData((prev) => ({ ...prev, medicineId: 'med_panadol_500' }));
        }
      })
      .catch(() => {
        setApprovedMedicines([{ id: 'med_panadol_500', medicineName: 'Panadol 500mg Tablets' }]);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!formData.batchNumber.trim()) {
      setError('Please provide a batch lot number.');
      setSubmitting(false);
      return;
    }

    if (!formData.medicineId) {
      setError('Please select an approved medicine formulation.');
      setSubmitting(false);
      return;
    }

    if (!formData.manufacturingDate || !formData.expiryDate) {
      setError('Both manufacturing date and expiry date are required.');
      setSubmitting(false);
      return;
    }

    // Validate that expiryDate > manufacturingDate
    if (new Date(formData.manufacturingDate) >= new Date(formData.expiryDate)) {
      setError('Manufacturing date must be earlier than expiry date.');
      setSubmitting(false);
      return;
    }

    try {
      const identifiers = formData.identifiersRaw
        ? formData.identifiersRaw.split('\n').map((s) => s.trim()).filter(Boolean)
        : [`PKG-${formData.batchNumber}-001`, `PKG-${formData.batchNumber}-002`];

      const res = await fetch('/api/batches/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          companyId: targetCompanyId,
          batchNumber: formData.batchNumber,
          medicineId: formData.medicineId,
          manufacturingDate: new Date(formData.manufacturingDate).toISOString(),
          expiryDate: new Date(formData.expiryDate).toISOString(),
          identifiers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Batch submission failed.');
      }

      router.push('/company/batches');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Batch registration failed');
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
            Register Production Batch
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Stage a new pharmaceutical production lot for consumer verification codes.
          </p>
        </div>
        <Link href="/company/batches">
          <Button variant="secondary" size="sm">
            ← Back to Batches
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
              Production Batch Number <span className="text-rose-500">*</span>
            </label>
            <Input
              placeholder="e.g. B-AMX-2026-01"
              value={formData.batchNumber}
              onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
              className="font-mono rounded-xl"
            />
            <p className="text-[11px] text-slate-400 mt-1">Unique production identification lot code printed on outer cartons.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Approved Medicine Formulation <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.medicineId}
              onChange={(e) => setFormData({ ...formData, medicineId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
            >
              {approvedMedicines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.medicineName} {m.brandName ? `(${m.brandName})` : ''}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">Only medicines approved by the regulator are eligible for batch registration.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Manufacturing Date <span className="text-rose-500">*</span>
              </label>
              <Input
                type="date"
                value={formData.manufacturingDate}
                onChange={(e) => setFormData({ ...formData, manufacturingDate: e.target.value })}
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Expiry Date <span className="text-rose-500">*</span>
              </label>
              <Input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Package Serialization Codes (One per line)
            </label>
            <textarea
              rows={4}
              placeholder="Leave blank to generate default batch packaging codes, or enter individual codes:&#10;PKG-AMX-001&#10;PKG-AMX-002"
              value={formData.identifiersRaw}
              onChange={(e) => setFormData({ ...formData, identifiersRaw: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
            />
            <p className="text-[11px] text-slate-400 mt-1">Optional. Each code represents an authentic serialized package code.</p>
          </div>

          <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl text-teal-950 text-xs">
            <span className="font-bold block mb-0.5">Verification Ready</span>
            Upon submission and regulatory activation, consumer mobile apps scanning these codes will immediately receive an authentic verification receipt.
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <Link href="/company/batches">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
              className="bg-[#14B8A6] hover:bg-[#0d9488] font-bold shadow-xs"
            >
              {submitting ? 'Registering Batch...' : 'Register Production Batch'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
