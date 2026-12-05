'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function NewPriceSubmissionPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [medicinesLoading, setMedicinesLoading] = useState(true);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [targetCompanyId, setTargetCompanyId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    medicineId: '',
    proposedPrice: '',
    justification: '',
  });

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        // Concurrently query authenticated session and registered company medicines
        const [sessionRes, medsRes] = await Promise.all([
          fetch('/api/auth/session').catch(() => null),
          fetch('/api/company/medicines'),
        ]);

        if (sessionRes && sessionRes.ok) {
          const sessionData = await sessionRes.json().catch(() => null);
          const cid = sessionData?.user?.companyId;
          if (cid && isMounted) {
            setTargetCompanyId(cid);
          }
        }

        if (!medsRes.ok) {
          const errData = await medsRes.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to retrieve registered company medicines.');
        }

        const medsData = await medsRes.json();
        if (medsData?.companyId && isMounted) {
          setTargetCompanyId((prev) => prev || medsData.companyId);
        }

        const approved = (medsData?.medicines || []).filter((m: any) => m.status === 'approved');

        if (isMounted) {
          setMedicines(approved);
          if (approved.length > 0) {
            setFormData((prev) => ({
              ...prev,
              medicineId: prev.medicineId || approved[0].id,
            }));
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Initialization failed');
        }
      } finally {
        if (isMounted) {
          setSessionLoading(false);
          setMedicinesLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedMed = medicines.find((m) => m.id === formData.medicineId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!formData.medicineId) {
      setError('Please select an approved medicine formulation.');
      setSubmitting(false);
      return;
    }

    const price = parseFloat(formData.proposedPrice);
    if (isNaN(price) || price <= 0) {
      setError('Please enter a valid price greater than 0.');
      setSubmitting(false);
      return;
    }

    if (!formData.justification.trim()) {
      setError('Please provide a statutory or economic justification for the price adjustment.');
      setSubmitting(false);
      return;
    }

    try {
      const payload: Record<string, any> = {
        medicineId: formData.medicineId,
        medicineName: selectedMed?.medicineName || 'Medicine',
        currentPrice: selectedMed?.referencePrice || 0,
        proposedPrice: price,
        justification: formData.justification.trim(),
      };
      if (targetCompanyId) {
        payload.companyId = targetCompanyId;
      }

      const res = await fetch('/api/prices/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit price update proposal.');
      }

      router.push('/company/prices');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Price submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const isFormDisabled = medicinesLoading || medicines.length === 0;

  return (
    <div className="max-w-2xl mx-auto space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Propose Price Update
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Submit a statutory ceiling price revision for regulatory evaluation.
          </p>
        </div>
        <Link href="/company/prices">
          <Button variant="secondary" size="sm">
            ← Back to Prices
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
        {sessionLoading || medicinesLoading ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Resolving authorized company catalog...
          </div>
        ) : medicines.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 space-y-2">
            <p className="font-semibold text-slate-700">No approved formulations found for your company.</p>
            <p>Formulations must be registered and approved by DRAP before retail prices can be adjusted.</p>
            <Link href="/company/medicines/new" className="inline-block pt-2">
              <Button size="sm" variant="outline">
                Submit New Formulation
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Medicine Formulation <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.medicineId}
                onChange={(e) => setFormData({ ...formData, medicineId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              >
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.medicineName} — Current: Rs. {Number(m.referencePrice || 0).toFixed(2)}
                  </option>
                ))}
              </select>
              {selectedMed && (
                <div className="mt-2.5 p-3 rounded-xl bg-teal-50/60 border border-teal-200/80 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-teal-950">{selectedMed.medicineName}</span>
                    <span className="text-teal-700 block text-[11px] mt-0.5">
                      {selectedMed.dosageForm} • {selectedMed.strength} {selectedMed.genericName ? `(${selectedMed.genericName})` : ''}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-teal-600 block uppercase font-bold tracking-wider">Current Price</span>
                    <span className="font-black text-teal-950 text-sm">
                      Rs. {Number(selectedMed.referencePrice || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Proposed Retail Price (PKR) <span className="text-rose-500">*</span>
              </label>
              <Input
                type="number"
                step="0.01"
                placeholder="e.g. 420.00"
                value={formData.proposedPrice}
                onChange={(e) => setFormData({ ...formData, proposedPrice: e.target.value })}
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Statutory Justification <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                placeholder="e.g. Active Pharmaceutical Ingredient (API) import tariff revision under DRAP Gazette notification 2026."
                value={formData.justification}
                onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
              <p className="text-[11px] text-slate-400 mt-1">Provide regulatory references or supply chain justifications.</p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link href="/company/prices">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                variant="primary"
                disabled={isFormDisabled || submitting}
                className="bg-[#14B8A6] hover:bg-[#0d9488] font-bold shadow-xs"
              >
                {submitting ? 'Submitting Proposal...' : 'Submit Price Proposal'}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
