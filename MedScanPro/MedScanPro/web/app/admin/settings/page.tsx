'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function AdminSettingsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 font-sans">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
          System Administration Settings
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Configure security governance parameters, alert thresholds, and review workflow notifications.
        </p>
      </div>

      <Card title="Security & Authentication Governance" subtitle="Server-side role protection and tenant boundaries">
        <div className="space-y-4 text-sm text-slate-800">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <div>
              <p className="font-bold text-slate-900">Privilege Escalation Protection</p>
              <p className="text-xs text-slate-500">Restricts role modification to server-side Admin SDK verification.</p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Active
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <div>
              <p className="font-bold text-slate-900">Submission SLA Alerts</p>
              <p className="text-xs text-slate-500">Notify reviewers when a medicine submission remains unreviewed for over 48 hours.</p>
            </div>
            <input type="checkbox" defaultChecked className="h-4 w-4 rounded text-brand focus:ring-brand" />
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-bold text-slate-900">Public Alert Push Synchronization</p>
              <p className="text-xs text-slate-500">Synchronize executed recall decisions to mobile consumer endpoints.</p>
            </div>
            <Button variant="outline" size="sm">Configure Topics</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
