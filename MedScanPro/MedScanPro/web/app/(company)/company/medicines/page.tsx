'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

export default function MedicinesListingPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'approved' | 'pending' | 'rejected'>('ALL');
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMedicine, setSelectedMedicine] = useState<any | null>(null);

  useEffect(() => {
    fetch('/api/company/medicines')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.medicines && Array.isArray(data.medicines)) {
          setMedicines(data.medicines);
        }
      })
      .catch((err) => console.error('Failed to load company medicines', err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = medicines.filter((m) => {
    const matchesSearch =
      (m.medicineName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.genericName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.brandName || '').toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Medicine Catalog
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your pharmaceutical formulations, brand references, and submission reviews.
          </p>
        </div>
        <Link href="/company/medicines/new">
          <Button variant="primary" className="bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold shadow-xs">
            + Submit New Medicine
          </Button>
        </Link>
      </div>

      <Card>
        {/* Search & Status Filter Controls */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="w-full max-w-sm">
            <Input
              placeholder="Search by brand or generic name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded-xl border-slate-200 text-xs"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {(['ALL', 'approved', 'pending', 'rejected'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-teal-50 text-teal-700 border border-teal-300 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {status === 'ALL' ? 'All Medicines' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Medicines Table */}
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Loading medicine catalog...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            <p className="font-semibold text-slate-700 text-sm">No medicines found</p>
            <p className="mt-1">Try adjusting your search criteria or submit a new medicine formulation.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-800">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Medicine & Brand</th>
                  <th className="px-4 py-3">Generic Name (INN)</th>
                  <th className="px-4 py-3">Form & Strength</th>
                  <th className="px-4 py-3">Ref. Price (PKR)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">{item.medicineName}</p>
                      <p className="text-xs text-slate-500">Brand: {item.brandName || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{item.genericName}</td>
                    <td className="px-4 py-3.5 text-xs">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold mr-1.5">
                        {item.dosageForm}
                      </span>
                      <span className="font-medium text-slate-700">{item.strength}</span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-xs text-slate-900">
                      Rs. {Number(item.referencePrice || 0).toFixed(2)}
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
                        className="text-[11px] font-semibold"
                      >
                        {item.status ? item.status.toUpperCase() : 'PENDING'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedMedicine(item)}
                        className="text-xs font-bold text-[#14B8A6] hover:text-[#0d9488] hover:underline cursor-pointer"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Formulation Inspection Modal */}
      {selectedMedicine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider">
                  Medicine Formulation Details
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">
                  {selectedMedicine.medicineName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedMedicine(null)}
                className="text-slate-400 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-100 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Brand Name</span>
                  <span className="font-bold text-slate-900">{selectedMedicine.brandName || '—'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Generic (INN)</span>
                  <span className="font-bold text-slate-900">{selectedMedicine.genericName || '—'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Dosage & Strength</span>
                  <span className="font-bold text-slate-900">{selectedMedicine.dosageForm} — {selectedMedicine.strength}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Reference Price</span>
                  <span className="font-bold text-teal-700">Rs. {Number(selectedMedicine.referencePrice || 0).toFixed(2)}</span>
                </div>
              </div>

              {selectedMedicine.packSize && (
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Pack Size</span>
                  <span className="font-semibold text-slate-800">{selectedMedicine.packSize}</span>
                </div>
              )}

              {selectedMedicine.indications && (
                <div>
                  <span className="text-slate-500 font-bold block mb-1">Therapeutic Indications</span>
                  <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl">
                    {selectedMedicine.indications}
                  </p>
                </div>
              )}

              {selectedMedicine.storageCondition && (
                <div>
                  <span className="text-slate-500 font-bold block mb-1">Storage Conditions</span>
                  <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl">
                    {selectedMedicine.storageCondition}
                  </p>
                </div>
              )}

              {selectedMedicine.precautions && (
                <div>
                  <span className="text-slate-500 font-bold block mb-1">Safety Warnings & Precautions</span>
                  <p className="text-slate-700 leading-relaxed bg-amber-50/70 border border-amber-200 text-amber-950 p-3 rounded-xl">
                    {selectedMedicine.precautions}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <Button variant="secondary" onClick={() => setSelectedMedicine(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
