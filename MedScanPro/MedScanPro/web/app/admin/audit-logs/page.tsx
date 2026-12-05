'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function AdminAuditLogsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [auditEvents, setAuditEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    fetch('/api/admin/audit-logs')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.logs && Array.isArray(data.logs)) {
          const formatted = data.logs.map((log: any) => ({
            id: log.id,
            action: log.action,
            actorUid: log.actorUid,
            actorRole: log.actorRole,
            targetCollection: log.targetCollection,
            targetId: log.targetId || '-',
            timestamp: log.timestamp ? log.timestamp.replace('T', ' ').slice(0, 19) : '',
            summary: log.action.replace(/_/g, ' ') + ` on ${log.targetCollection}`,
          }));
          setAuditEvents(formatted);
        }
      })
      .catch((err) => console.error('Failed to load audit logs', err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = auditEvents.filter(
    (e) =>
      e.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.actorUid && e.actorUid.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Security Audit Trail Explorer
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Server-recorded administrative action logs for governance and operational integrity.
          </p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-900 text-white text-xs leading-relaxed flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-teal-500/20 text-[#14B8A6] flex items-center justify-center font-bold">
            ✓
          </div>
          <div>
            <span className="font-bold text-teal-300 block mb-0.5">Immutable Audit Log Storage</span>
            Writes to audit collections are restricted exclusively to privileged server operations.
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-mono text-[10px] hidden sm:inline">
          Server-Verified
        </span>
      </div>

      <Card>
        <div className="mb-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="w-full sm:w-80">
            <input
              type="text"
              placeholder="Search by action, actor, or entity..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition"
            />
          </div>
          <div className="text-xs text-slate-500 font-medium">
            Displaying {filtered.length} audit entries
          </div>
        </div>

        <div className="overflow-x-auto -mx-6 -mb-6">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="px-6 py-3.5">Timestamp</th>
                <th className="px-6 py-3.5">Action Identifier</th>
                <th className="px-6 py-3.5">Actor / Role</th>
                <th className="px-6 py-3.5">Target Entity</th>
                <th className="px-6 py-3.5">Event Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs">
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-brand-soft/40 transition-colors">
                    <td className="px-6 py-4 text-slate-500 font-sans">{item.timestamp}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">{item.action}</td>
                    <td className="px-6 py-4 font-sans">
                      <span className="font-semibold text-slate-800 block truncate max-w-xs">{item.actorUid}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold">
                        {item.actorRole}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {item.targetCollection}/{item.targetId}
                    </td>
                    <td className="px-6 py-4 font-sans text-xs text-slate-700 max-w-sm leading-relaxed">
                      {item.summary}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-sans">
                    <p className="font-semibold text-sm">No audit logs found</p>
                    <p className="text-xs text-slate-400 mt-1">Audit log is clear.</p>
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
