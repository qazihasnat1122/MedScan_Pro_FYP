'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    fetch('/api/admin/users')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.users && Array.isArray(data.users)) {
          setUsers(data.users);
        }
      })
      .catch((err) => console.error('Failed to load users', err))
      .finally(() => setLoading(false));
  }, []);

  const superAdmins = users.filter((u) => u.platformRole === 'super_admin').length;
  const admins = users.filter((u) => u.platformRole === 'admin').length;
  const companyUsers = users.filter((u) => u.platformRole === 'company_user').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
          Platform Identity & Role Governance
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Audit user privileges, enforce platform vs company role boundaries, and manage administrative credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Super Administrators</p>
          <p className="text-3xl font-black text-slate-950 mt-2">{superAdmins}</p>
          <p className="text-xs text-slate-400 mt-1">Full platform authority</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Platform Reviewers</p>
          <p className="text-3xl font-black text-slate-950 mt-2">{admins}</p>
          <p className="text-xs text-slate-400 mt-1">Catalog and batch approvals</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Company Personnel</p>
          <p className="text-3xl font-black text-slate-950 mt-2">{companyUsers}</p>
          <p className="text-xs text-slate-400 mt-1">Tenant-isolated company users</p>
        </Card>
      </div>

      <Card title="Platform User Directory" subtitle="Current registered users and role assignments">
        <div className="overflow-x-auto -mx-6 -my-6">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="px-6 py-3.5">User Identity & Email</th>
                <th className="px-6 py-3.5">Platform Role</th>
                <th className="px-6 py-3.5">Affiliated Organization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.length > 0 ? (
                users.map((u) => (
                  <tr key={u.uid} className="hover:bg-brand-soft/40 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{u.email}</td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          u.platformRole === 'super_admin'
                            ? 'danger'
                            : u.platformRole === 'admin'
                            ? 'info'
                            : 'neutral'
                        }
                      >
                        {u.platformRole}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-600">
                      {u.companyId || 'Central Administration'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-500">
                    <p className="font-semibold text-sm">No registered users loaded</p>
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
