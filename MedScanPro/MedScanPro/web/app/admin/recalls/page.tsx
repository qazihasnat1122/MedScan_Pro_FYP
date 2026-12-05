'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function AdminRecallsPage() {
  const [recalls, setRecalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState<any | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRecalls = React.useCallback(async () => {
    try {
      const res = await fetch('/api/safety/recalls');
      if (res.ok) {
        const data = await res.json();
        if (data?.recalls && Array.isArray(data.recalls)) {
          setRecalls(data.recalls);
        }
      }
    } catch (err) {
      console.error('Failed to load admin recalls', err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchRecalls();
  }, [fetchRecalls]);

  const handleExecuteRecall = async (id: string) => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/safety/recalls', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ recallRequestId: id, action: 'approve_and_execute' }),
      });
      if (res.ok) {
        setRecalls((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: 'executed' } : r))
        );
      }
      setConfirmModal(null);
      fetchRecalls();
    } catch (err) {
      console.error('Recall execution failed', err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Safety Recalls & Enforcement
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Execute batch recalls and broadcast emergency safety notices to mobile application users.
          </p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200 text-xs text-rose-900 leading-relaxed flex items-start gap-3">
        <svg className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <div>
          <span className="font-bold block mb-0.5">Emergency Recall Enforcement</span>
          Executing a recall updates the batch status in the database to <code className="bg-rose-100 px-1 py-0.5 rounded font-mono">recalled</code>, automatically flagging scans in the mobile consumer application and generating an immediate safety notice.
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto -mx-6 -my-6">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="px-6 py-3.5">Batch & Medicine</th>
                <th className="px-6 py-3.5">Manufacturer</th>
                <th className="px-6 py-3.5">Reported Defect Reason</th>
                <th className="px-6 py-3.5">Urgency</th>
                <th className="px-6 py-3.5">Recall Status</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recalls.length > 0 ? (
                recalls.map((item) => (
                  <tr key={item.id} className="hover:bg-brand-soft/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-mono font-bold text-slate-900">{item.batchNumber}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{item.medicineName}</p>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-700">{item.companyName}</td>
                    <td className="px-6 py-4 text-xs text-slate-800 max-w-sm leading-relaxed">{item.reason}</td>
                    <td className="px-6 py-4">
                      <Badge variant={item.urgency === 'HIGH' ? 'danger' : 'warning'}>
                        {item.urgency}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={item.status === 'executed' ? 'danger' : 'warning'}>
                        {item.status === 'executed' ? 'RECALLED & BROADCAST' : 'PENDING REVIEW'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.status === 'pending' && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setConfirmModal(item)}
                        >
                          Execute Recall
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <p className="font-semibold text-sm">No active recall requests</p>
                    <p className="text-xs text-slate-400 mt-1">Pharmacovigilance queue is clear.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Execution Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-black text-slate-950">Confirm Recall Execution</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to enforce recall on batch <strong className="text-slate-900 font-mono">{confirmModal.batchNumber}</strong> ({confirmModal.medicineName})? This will immediately broadcast safety alerts to all connected consumers.
            </p>
            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button variant="outline" onClick={() => setConfirmModal(null)}>Cancel</Button>
              <Button
                variant="danger"
                onClick={() => handleExecuteRecall(confirmModal.id)}
                isLoading={actionLoading}
              >
                Confirm & Enforce Recall
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
