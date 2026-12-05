'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

export default function AdminSafetyAlertsPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [level, setLevel] = useState('WARNING');
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAlerts = React.useCallback(async () => {
    try {
      const res = await fetch('/api/safety/alerts');
      if (res.ok) {
        const data = await res.json();
        if (data?.alerts && Array.isArray(data.alerts)) {
          setAlerts(data.alerts);
        }
      }
    } catch (err) {
      console.error('Failed to load safety alerts', err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await fetch('/api/safety/alerts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ title, message, level }),
      });
      if (res.ok) {
        setShowCreateModal(false);
        setTitle('');
        setMessage('');
        setLevel('WARNING');
        fetchAlerts();
      }
    } catch (err) {
      console.error('Failed to broadcast alert', err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
            Public Safety Alerts & Advisories
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Broadcast emergency alerts directly to patient mobile applications and healthcare providers.
          </p>
        </div>
        <Button variant="danger" onClick={() => setShowCreateModal(true)}>
          + Broadcast New Safety Alert
        </Button>
      </div>

      <div className="p-4 rounded-2xl bg-[#EBF7F9] border border-[#BCE4E8] text-xs text-slate-900 leading-relaxed flex items-center gap-3">
        <svg className="w-5 h-5 text-brand shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>
          Safety alerts are automatically broadcast to mobile clients with severity classification (<code className="font-mono text-[11px] font-bold">INFO</code>, <code className="font-mono text-[11px] font-bold">WARNING</code>, or <code className="font-mono text-[11px] font-bold text-rose-700">CRITICAL</code>).
        </span>
      </div>

      <Card>
        <div className="overflow-x-auto -mx-6 -my-6">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="px-6 py-3.5">Alert Title & Content</th>
                <th className="px-6 py-3.5">Severity Level</th>
                <th className="px-6 py-3.5">Broadcast Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {alerts.length > 0 ? (
                alerts.map((item) => (
                  <tr key={item.id} className="hover:bg-brand-soft/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 max-w-xl leading-relaxed">{item.message}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={item.level === 'CRITICAL' ? 'danger' : item.level === 'WARNING' ? 'warning' : 'info'}>
                        {item.level}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">{item.createdAt || 'Recent'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-500">
                    <p className="font-semibold text-sm">No active safety alerts</p>
                    <p className="text-xs text-slate-400 mt-1">Broadcast feed is clear.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Broadcast Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-black text-slate-950">
              Broadcast Emergency Safety Alert
            </h3>
            <p className="text-xs text-slate-500">
              This message will be distributed to mobile applications and public notification endpoints.
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                label="Alert Title"
                placeholder="e.g. Precautionary Batch Recall Notice"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                  Severity Level
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand"
                >
                  <option value="INFO">INFO — Advisory or informative notice</option>
                  <option value="WARNING">WARNING — Action recommended</option>
                  <option value="CRITICAL">CRITICAL — Immediate safety recall</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                  Alert Message
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Provide precise details, affected lot numbers, and recommended consumer actions..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand placeholder-slate-400"
                  required
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="danger" isLoading={actionLoading}>
                  Broadcast Alert
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
