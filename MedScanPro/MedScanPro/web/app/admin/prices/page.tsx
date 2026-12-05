'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function AdminPricesPage() {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectModalItem, setRejectModalItem] = useState<any | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const fetchProposals = React.useCallback(async () => {
    try {
      const url = filterStatus === 'ALL'
        ? '/api/prices/submissions'
        : `/api/prices/submissions?status=${filterStatus.toLowerCase()}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data?.submissions && Array.isArray(data.submissions)) {
          setProposals(data.submissions);
        }
      }
    } catch (err) {
      console.error('Failed to load price submissions', err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  React.useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  const handleReview = async (id: string, status: string, rejectionReason?: string) => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/prices/submissions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ submissionId: id, status, rejectionReason }),
      });
      if (res.ok) {
        setProposals((prev) =>
          prev.map((p) => (p.id === id ? { ...p, status } : p))
        );
      }
      fetchProposals();
    } catch (err) {
      console.error('Price review failed', err);
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = proposals.filter((p) =>
    filterStatus === 'ALL' ? true : p.status === filterStatus
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Maximum Retail Price Oversight
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review proposed retail price updates submitted by pharmaceutical manufacturers.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">Status:</span>
        {['ALL', 'pending', 'approved', 'rejected'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
              filterStatus === s
                ? 'bg-brand text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <Card>
        <div className="overflow-x-auto -mx-6 -my-6">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="px-6 py-3.5">Medicine Formulation</th>
                <th className="px-6 py-3.5">Current Price</th>
                <th className="px-6 py-3.5">Proposed Price</th>
                <th className="px-6 py-3.5">Submitting Manufacturer</th>
                <th className="px-6 py-3.5">Review Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-brand-soft/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">{item.medicineName}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-500">
                      PKR {Number(item.currentPrice || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-brand">
                      PKR {Number(item.proposedPrice || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-700">{item.companyName}</td>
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
                    <td className="px-6 py-4 text-right space-x-2">
                      {item.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleReview(item.id, 'approved')}
                            isLoading={actionLoading}
                          >
                            Approve Price
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setRejectModalItem(item);
                              setRejectionReason('Exceeds statutory maximum retail price threshold under DRAP Drug Pricing Policy.');
                              setValidationError(null);
                            }}
                            isLoading={actionLoading}
                          >
                            Reject...
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <p className="font-semibold text-sm">No price proposals found</p>
                    <p className="text-xs text-slate-400 mt-1">Price review queue is clear.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Rejection Reason Modal */}
      {rejectModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-black text-slate-950">
              Reject Price Proposal
            </h3>
            <p className="text-xs text-slate-500">
              Specify the statutory or policy reason for rejecting the price proposal for{' '}
              <strong className="text-slate-800">{rejectModalItem.medicineName}</strong> (PKR{' '}
              {Number(rejectModalItem.proposedPrice || 0).toFixed(2)}).
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Rejection Reason <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => {
                  setRejectionReason(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. Exceeds statutory maximum retail price threshold under DRAP Drug Pricing Policy."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              {validationError && (
                <p className="text-xs text-rose-600 font-semibold mt-1">{validationError}</p>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => {
                  setRejectModalItem(null);
                  setValidationError(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  if (!rejectionReason || !rejectionReason.trim()) {
                    setValidationError('Please provide a specific statutory or economic reason for rejection.');
                    return;
                  }
                  handleReview(rejectModalItem.id, 'rejected', rejectionReason.trim());
                  setRejectModalItem(null);
                  setRejectionReason('');
                  setValidationError(null);
                }}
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
