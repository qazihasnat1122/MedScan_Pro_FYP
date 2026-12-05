'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function CompanySettingsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 font-sans">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Portal Settings
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Configure security notifications, automated scan alerts, and submission preferences.
        </p>
      </div>

      <Card title="Security & Notifications">
        <div className="space-y-4 text-sm text-slate-800">
          <div className="flex items-center justify-between py-3 border-b border-slate-100">
            <div>
              <p className="font-bold text-slate-900">CSRF & Session Validation</p>
              <p className="text-xs text-slate-500">Strict XMLHttpRequest verification for all state changes.</p>
            </div>
            <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
              Active
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-slate-100">
            <div>
              <p className="font-bold text-slate-900">Batch Scan Anomaly Alerts</p>
              <p className="text-xs text-slate-500">Email company officers when rapid consumer scanning spikes occur.</p>
            </div>
            <input
              type="checkbox"
              defaultChecked
              className="h-4 w-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
            />
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-bold text-slate-900">Regulatory Notification Webhooks</p>
              <p className="text-xs text-slate-500">Dispatch recall execution events to company ERP systems.</p>
            </div>
            <Button variant="outline" size="sm">
              Configure
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
