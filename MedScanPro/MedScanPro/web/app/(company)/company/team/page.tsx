'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

export default function TeamManagementPage() {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('regulatory_officer');
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/company/team')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.members && Array.isArray(data.members)) {
          setMembers(data.members);
        }
      })
      .catch((err) => console.error('Failed to load team members', err))
      .finally(() => setLoading(false));
  }, []);

  const roleLabels: Record<string, string> = {
    company_owner: 'Company Owner (Full Access)',
    company_admin: 'Company Administrator',
    regulatory_officer: 'Regulatory Officer (Formulations & Recalls)',
    quality_officer: 'Quality Officer (Batches)',
    viewer: 'Viewer (Read-Only)',
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setShowInviteModal(false);
    setInviteEmail('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Team Members
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Authorized company personnel and their operational permissions.
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowInviteModal(true)} className="bg-[#14B8A6] hover:bg-[#0d9488] font-bold shadow-xs">
          + Invite Team Member
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Members</p>
          <p className="text-3xl font-black text-slate-900 mt-2">{members.length}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Access Scope</p>
          <p className="text-sm font-bold text-teal-700 mt-2">Organization Scoped Only</p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Verification Level</p>
          <p className="text-sm font-bold text-slate-900 mt-2">DRAP Licensed Manufacturer</p>
        </div>
      </div>

      <Card title="Active Team Personnel">
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-xs">Loading team roster...</div>
        ) : members.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">No personnel registered.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-800">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Member Details</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Added Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0 border border-teal-200">
                          {member.email ? member.email.slice(0, 2).toUpperCase() : 'CO'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{member.name || member.email.split('@')[0]}</p>
                          <p className="text-xs text-slate-500">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                      {roleLabels[member.role] || member.role}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="success" className="text-[10px]">
                        ACTIVE
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {member.createdAt ? member.createdAt.slice(0, 10) : '2026-01-10'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <h3 className="text-lg font-black text-slate-900">Invite Team Member</h3>
            <p className="text-xs text-slate-500 mt-1">
              Send an authorization invite to add a compliance or quality officer.
            </p>

            <form onSubmit={handleInvite} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Corporate Email
                </label>
                <Input
                  type="email"
                  required
                  placeholder="e.g. officer@gsk.com.pk"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Role Assignment
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
                >
                  <option value="regulatory_officer">Regulatory Officer</option>
                  <option value="quality_officer">Quality Officer</option>
                  <option value="company_admin">Company Admin</option>
                  <option value="viewer">Viewer (Read-Only)</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setShowInviteModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" className="bg-[#14B8A6] hover:bg-[#0d9488] font-bold">
                  Send Invite
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
