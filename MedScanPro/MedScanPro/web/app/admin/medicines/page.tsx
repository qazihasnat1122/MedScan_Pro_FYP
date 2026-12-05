'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

export default function AdminMedicinesPage() {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [inspectModal, setInspectModal] = useState<any | null>(null);
  const [rejectModal, setRejectModal] = useState<any | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Incomplete regulatory documentation');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchSubmissions = React.useCallback(async () => {
    try {
      const url = filterStatus === 'ALL'
        ? '/api/admin/medicines/submissions'
        : `/api/admin/medicines/submissions?status=${filterStatus.toLowerCase()}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data?.submissions && Array.isArray(data.submissions)) {
          setSubmissions(data.submissions);
        }
      }
    } catch (err) {
      console.error('Failed to load admin medicine submissions', err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  React.useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleReview = async (submissionId: string, status: string, reason?: string) => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/medicines/submissions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ submissionId, status, rejectionReason: reason }),
      });
      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === submissionId ? { ...s, status } : s))
        );
      }
      setInspectModal(null);
      setRejectModal(null);
      fetchSubmissions();
    } catch (err) {
      console.error('Review action failed', err);
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = submissions.filter((s) => {
    const matchesStatus = filterStatus === 'ALL' ? true : s.status === filterStatus;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      (s.medicineName && s.medicineName.toLowerCase().includes(term)) ||
      (s.genericName && s.genericName.toLowerCase().includes(term)) ||
      (s.companyName && s.companyName.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Medicine Catalog Approvals
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review medicine submissions before indexing them into the public consumer verification catalog.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1 shrink-0">Status:</span>
          {['ALL', 'pending', 'approved', 'rejected'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all shrink-0 ${
                filterStatus === s
                  ? 'bg-brand text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Search medicine or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition"
          />
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto -mx-6 -my-6">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="px-6 py-3.5">Medicine Formulation</th>
                <th className="px-6 py-3.5">Generic Name</th>
                <th className="px-6 py-3.5">Submitting Manufacturer</th>
                <th className="px-6 py-3.5">Reference Price</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Review Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-brand-soft/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">{item.medicineName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.dosageForm} • {item.strength}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 font-medium">
                      {item.genericName || '—'}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-800">
                      {item.companyName || '—'}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-900">
                      PKR {Number(item.referencePrice || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          item.status === 'approved'
                            ? 'success'
                            : item.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {item.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setInspectModal(item)}
                      >
                        Inspect
                      </Button>
                      {item.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleReview(item.id, 'approved')}
                            isLoading={actionLoading}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setRejectModal(item);
                              setRejectionReason('Incomplete regulatory documentation');
                            }}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <p className="font-semibold text-sm">No medicine submissions found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {filterStatus !== 'ALL' ? `No submissions with status "${filterStatus}"` : 'All review queues are currently clear.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Formulation Inspection Modal */}
      {inspectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-950">
                Formulation Review: {inspectModal.medicineName}
              </h3>
              <Badge
                variant={
                  inspectModal.status === 'approved'
                    ? 'success'
                    : inspectModal.status === 'rejected'
                    ? 'danger'
                    : 'warning'
                }
              >
                {inspectModal.status.toUpperCase()}
              </Badge>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Generic Name</span>
                  <span className="font-semibold text-slate-800">{inspectModal.genericName || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Brand Name</span>
                  <span className="font-semibold text-slate-800">{inspectModal.brandName || inspectModal.medicineName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Manufacturer</span>
                  <span className="font-semibold text-slate-800">{inspectModal.companyName || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Reference Price</span>
                  <span className="font-bold text-brand">PKR {Number(inspectModal.referencePrice || 0).toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Form & Strength</span>
                  <span className="font-semibold text-slate-800">{inspectModal.dosageForm} ({inspectModal.strength})</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Regulatory ID</span>
                  <span className="font-mono text-slate-800">{inspectModal.id}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button variant="outline" onClick={() => setInspectModal(null)}>
                Close
              </Button>
              {inspectModal.status === 'pending' && (
                <>
                  <Button
                    variant="danger"
                    onClick={() => {
                      setRejectModal(inspectModal);
                      setInspectModal(null);
                    }}
                  >
                    Reject...
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => handleReview(inspectModal.id, 'approved')}
                    isLoading={actionLoading}
                  >
                    Confirm Approval & Publish
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rejection Reason Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-black text-slate-950">
              Reject Formulation Submission
            </h3>
            <p className="text-xs text-slate-500">
              Specify the reason for rejecting <strong className="text-slate-800">{rejectModal.medicineName}</strong>. This notice will be returned to the manufacturer.
            </p>

            <Input
              label="Rejection Reason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Incomplete formulation documentation"
              required
            />

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button variant="outline" onClick={() => setRejectModal(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => handleReview(rejectModal.id, 'rejected', rejectionReason)}
                isLoading={actionLoading}
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
