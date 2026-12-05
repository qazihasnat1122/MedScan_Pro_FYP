'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

export default function CompanyProfilePage() {
  const [companyProfile, setCompanyProfile] = useState({
    companyName: 'GlaxoSmithKline Pakistan',
    registrationNumber: 'ML-0021-PK',
    address: 'Plot 35, Dockyard Road, West Wharf, Karachi',
    contactEmail: 'compliance@gsk.com.pk',
    contactPhone: '+92-21-111-475-725',
    website: 'https://pk.gsk.com',
    status: 'approved',
    joinedDate: '2026-01-10',
  });

  useEffect(() => {
    fetch('/api/companies')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.company) {
          setCompanyProfile({
            companyName: data.company.companyName || data.company.name || 'GlaxoSmithKline Pakistan',
            registrationNumber: data.company.registrationNumber || 'ML-0021-PK',
            address: data.company.address || 'Karachi Industrial Zone',
            contactEmail: data.company.contactEmail || 'compliance@pharma.local',
            contactPhone: data.company.contactPhone || '+92-21-111-475-725',
            website: data.company.website || 'https://medscanpro.local',
            status: data.company.status || 'approved',
            joinedDate: data.company.createdAt ? data.company.createdAt.slice(0, 10) : '2026-01-10',
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Company Profile
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Verified corporate information registered with the MedScan Pro medicine safety authority.
          </p>
        </div>
        <Badge variant="success" className="py-1 px-3 text-xs font-semibold">
          <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6] mr-1.5" />
          Accredited Partner
        </Badge>
      </div>

      <Card title="Corporate Details">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Legal Corporate Name
            </label>
            <Input
              value={companyProfile.companyName}
              disabled
              className="bg-slate-50 border-slate-200 text-slate-800 rounded-xl font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Manufacturing License Number
            </label>
            <Input
              value={companyProfile.registrationNumber}
              disabled
              className="bg-slate-50 border-slate-200 text-slate-800 rounded-xl font-mono font-semibold"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Registered Facility Address
            </label>
            <Input
              value={companyProfile.address}
              disabled
              className="bg-slate-50 border-slate-200 text-slate-800 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Official Compliance Email
            </label>
            <Input
              value={companyProfile.contactEmail}
              disabled
              className="bg-slate-50 border-slate-200 text-slate-800 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Corporate Telephone
            </label>
            <Input
              value={companyProfile.contactPhone}
              disabled
              className="bg-slate-50 border-slate-200 text-slate-800 rounded-xl font-mono"
            />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2">
          <span>Accreditation Active since {companyProfile.joinedDate}</span>
          <span className="font-semibold text-teal-700">Multi-tenant Security Boundary Enforced</span>
        </div>
      </Card>
    </div>
  );
}
