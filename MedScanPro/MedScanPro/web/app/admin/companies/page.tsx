'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

export default function AdminCompaniesPage() {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewModal, setReviewModal] = useState<{ id: string; name: string } | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Invalid registration details');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchCompanies = React.useCallback(async () => {
    try {
      const url = filterStatus === 'ALL'
        ? '/api/admin/companies'
        : `/api/admin/companies?status=${filterStatus.toLowerCase()}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data?.companies && Array.isArray(data.companies)) {
          setCompanies(data.companies);
        }
      }
    } catch (err) {
      console.error('Failed to load admin companies', err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  React.useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleUpdateStatus = async (companyId: string, status: string, reason?: string) => {
    setActionLoading(true);
    try {
      await fetch('/api/admin/companies', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ companyId, status, reason }),
      });

      setCompanies((prev) =>
        prev.map((c) => (c.id === companyId ? { ...c, status } : c))
      );
      setReviewModal(null);
      setRejectionReason('Invalid registration details');
      fetchCompanies();
    } catch {
      setCompanies((prev) =>
        prev.map((c) => (c.id === companyId ? { ...c, status } : c))
      );
      setReviewModal(null);
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = companies.filter((c) => {
    const matchesStatus = filterStatus === 'ALL' ? true : c.status === filterStatus;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      (c.companyName && c.companyName.toLowerCase().includes(term)) ||
      (c.registrationNumber && c.registrationNumber.toLowerCase().includes(term)) ||
      (c.contactEmail && c.contactEmail.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Pharmaceutical Manufacturer Accreditation
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review corporate credentials, approve manufacturing accounts, or suspend non-compliant organizations.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1 shrink-0">Status:</span>
          {['ALL', 'pending', 'approved', 'suspended', 'rejected'].map((s) => (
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

        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Search manufacturer or license #..."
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
                <th className="px-6 py-3.5">Company Legal Name</th>
                <th className="px-6 py-3.5">Registration / License #</th>
                <th className="px-6 py-3.5">Contact Email</th>
                <th className="px-6 py-3.5">Accreditation Status</th>
                <th className="px-6 py-3.5">Registration Date</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length > 0 ? (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-brand-soft/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">{c.companyName}</td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-600">{c.registrationNumber || '—'}</td>
                    <td className="px-6 py-4 text-xs text-slate-600">{c.contactEmail || '—'}</td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          c.status === 'approved'
                            ? 'success'
                            : c.status === 'suspended'
                            ? 'neutral'
                            : c.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {c.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">{c.registeredAt || '—'}</td>
                    <td className="px-6 py-4 text-right space-x-2 shrink-0">
                      {c.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleUpdateStatus(c.id, 'approved')}
                            isLoading={actionLoading}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setReviewModal({ id: c.id, name: c.companyName })}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      {c.status === 'approved' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateStatus(c.id, 'suspended', 'Administrative hold')}
                        >
                          Suspend
                        </Button>
                      )}
                      {c.status === 'suspended' && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleUpdateStatus(c.id, 'approved', 'Reinstated')}
                        >
                          Reinstate
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <p className="font-semibold text-sm">No pharmaceutical manufacturers found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {filterStatus !== 'ALL' ? `No organizations with status "${filterStatus}"` : 'All manufacturer registrations are clear.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Rejection Dialog */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-black text-slate-950">Reject Accreditation</h3>
            <p className="text-xs text-slate-500">
              State the reason for rejecting <strong className="text-slate-800">{reviewModal.name}</strong>.
            </p>
            <div className="space-y-4">
              <Input
                label="Rejection Reason"
                placeholder="e.g. Invalid manufacturing license registration code"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                required
              />
              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <Button variant="outline" onClick={() => setReviewModal(null)}>Cancel</Button>
                <Button
                  variant="danger"
                  onClick={() => handleUpdateStatus(reviewModal.id, 'rejected', rejectionReason)}
                  isLoading={actionLoading}
                >
                  Confirm Rejection
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
