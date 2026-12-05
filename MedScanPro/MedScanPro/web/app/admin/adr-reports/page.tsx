'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { ReactionReportDoc } from '@/lib/types/models';

export default function AdminAdrReportsPage() {
  const [reports, setReports] = useState<ReactionReportDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [selectedReport, setSelectedReport] = useState<ReactionReportDoc | null>(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = filterSeverity === 'ALL'
        ? '/api/admin/reports/reactions'
        : `/api/admin/reports/reactions?severity=${encodeURIComponent(filterSeverity)}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Failed to load ADR reports (HTTP ${res.status})`);
      }
      const data = await res.json();
      if (data?.reports && Array.isArray(data.reports)) {
        setReports(data.reports);
      } else {
        setReports([]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown network error';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [filterSeverity]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const filtered = reports.filter((r) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      r.medicineName.toLowerCase().includes(term) ||
      r.suspectedReaction.toLowerCase().includes(term) ||
      (r.additionalNotes && r.additionalNotes.toLowerCase().includes(term));
    return matchesSearch;
  });

  const getSeverityBadge = (severity: string) => {
    const s = severity.toLowerCase();
    if (s === 'severe') {
      return <Badge variant="danger">Severe Adverse Event</Badge>;
    }
    if (s === 'moderate') {
      return <Badge variant="warning">Moderate Reaction</Badge>;
    }
    return <Badge variant="neutral">Mild</Badge>;
  };

  const formatTimestamp = (ts?: string) => {
    if (!ts) return 'Not recorded';
    try {
      const d = new Date(ts);
      if (isNaN(d.getTime())) return ts;
      return d.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return ts;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Adverse Reaction Reports
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Review reported medicine reactions and track their status. Reporter information is protected.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={fetchReports}
          disabled={loading}
          className="text-xs shrink-0"
        >
          {loading ? 'Refreshing...' : 'Refresh Inbox'}
        </Button>
      </div>

      {/* Safety Notice Banner */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-950 text-xs leading-relaxed flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-800 flex items-center justify-center font-bold shrink-0">
            ℹ
          </div>
          <div>
            <span className="font-bold text-amber-900 block mb-0.5 text-xs">
              Demonstration Only
            </span>
            Demonstration only — Reports are not submitted to DRAP. Patient privacy IDs are protected.
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-amber-200/60 text-amber-900 font-medium text-[11px] hidden sm:inline shrink-0">
          Review Mode
        </span>
      </div>

      {/* Filters and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1 shrink-0">Severity:</span>
          {['ALL', 'Severe', 'Moderate', 'Mild'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterSeverity(s)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition shrink-0 ${
                filterSeverity === s
                  ? 'bg-brand text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Search medicine, symptoms, notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition"
          />
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold">Error:</span>
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={fetchReports}>
            Retry
          </Button>
        </div>
      )}

      {/* Reports Table / Card View */}
      <Card>
        <div className="mb-4 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Reaction Reports Inbox</span>
          <span>Displaying {filtered.length} reports</span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            <div className="inline-block animate-spin w-6 h-6 border-2 border-brand border-t-transparent rounded-full mb-2" />
            <p>Loading reaction reports...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3 text-lg">
              ✓
            </div>
            <p className="text-sm font-bold text-slate-800">No adverse reactions have been reported yet.</p>
            <p className="text-xs text-slate-400 mt-1">
              New patient reports submitted via the mobile app will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6 -mb-6">
            <table className="w-full text-left text-sm text-slate-800">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
                <tr>
                  <th className="px-6 py-3.5">Submission Time</th>
                  <th className="px-6 py-3.5">Medicine Name</th>
                  <th className="px-6 py-3.5">Reaction</th>
                  <th className="px-6 py-3.5">Severity</th>
                  <th className="px-6 py-3.5">Onset Time</th>
                  <th className="px-6 py-3.5">Reporter ID</th>
                  <th className="px-6 py-3.5 text-right">View Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {formatTimestamp(r.submittedAt)}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {r.medicineName}
                    </td>
                    <td className="px-6 py-4 text-slate-700 max-w-xs truncate" title={r.suspectedReaction}>
                      {r.suspectedReaction}
                    </td>
                    <td className="px-6 py-4">
                      {getSeverityBadge(r.severity)}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {r.onsetTime}
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-500">
                      {r.maskedReporterId || 'Anonymous'}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedReport(r)}
                        className="text-xs"
                      >
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Inspect Detail Modal (Read-Only) */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-brand uppercase tracking-wider bg-brand-soft px-2 py-0.5 rounded-full border border-brand/20">
                  Report Reference: {selectedReport.id.slice(0, 12)}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {selectedReport.medicineName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Severity Level
                </span>
                <div className="mt-1">
                  {getSeverityBadge(selectedReport.severity)}
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Onset Time
                </span>
                <span className="text-slate-900 font-semibold text-sm mt-0.5 block">
                  {selectedReport.onsetTime}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Reported Time
                </span>
                <span className="text-slate-800 mt-0.5 block">
                  {formatTimestamp(selectedReport.submittedAt)}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Patient Consent
                </span>
                <span className="text-emerald-700 font-bold mt-0.5 block">
                  {selectedReport.consentGiven ? '✓ Consent Granted' : '✗ No Consent Recorded'}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Reported Reaction
              </span>
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-slate-800 leading-relaxed font-semibold">
                {selectedReport.suspectedReaction}
              </div>
            </div>

            {selectedReport.additionalNotes && (
              <div className="space-y-2 text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Additional Notes
                </span>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-800 leading-relaxed">
                  {selectedReport.additionalNotes}
                </div>
              </div>
            )}

            {selectedReport.localPhotoPaths && selectedReport.localPhotoPaths.length > 0 && (
              <div className="p-3 bg-brand-soft rounded-xl border border-brand/20 text-xs text-brand flex items-center gap-2">
                <span className="text-base">📷</span>
                <span>
                  <strong>Photos Attached:</strong> {selectedReport.localPhotoPaths.length} photo(s) on reporter device.
                </span>
              </div>
            )}

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/60 text-[11px] text-amber-900 leading-normal">
              <strong>Notice:</strong> Demonstration system. Unverified patient reports are logged for prototype demonstration only.
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 italic">
                Read-only review console.
              </span>
              <Button variant="outline" size="sm" onClick={() => setSelectedReport(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
