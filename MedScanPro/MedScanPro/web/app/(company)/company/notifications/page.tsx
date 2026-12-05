'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';

export default function CompanyNotificationsPage() {
  const notifications = [
    {
      id: 'notif_1',
      title: 'Batch B-AMX-2025-09 Recall Executed',
      message: 'Administrative review completed. Batch marked as RECALLED. Public safety broadcast dispatched.',
      time: '2 hours ago',
      level: 'danger',
    },
    {
      id: 'notif_2',
      title: 'Price Adjustment Staged',
      message: 'Proposed price update for Amoxicillin 500mg (PKR 385.00) submitted for regulatory review.',
      time: '1 day ago',
      level: 'info',
    },
    {
      id: 'notif_3',
      title: 'Medicine Catalog Entry Approved',
      message: 'Amoxicillin 500mg Capsule successfully indexed into public reference catalog.',
      time: '4 days ago',
      level: 'success',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 font-sans">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Notifications & Activity
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Real-time updates regarding submissions, batch scans, and administrative reviews.
        </p>
      </div>

      <Card>
        <div className="divide-y divide-slate-100">
          {notifications.map((item) => (
            <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3">
              <div
                className={`h-2.5 w-2.5 rounded-full mt-1.5 shrink-0 ${
                  item.level === 'danger'
                    ? 'bg-rose-500'
                    : item.level === 'success'
                    ? 'bg-emerald-500'
                    : 'bg-teal-500'
                }`}
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                  <span className="text-xs text-slate-400 font-medium">{item.time}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.message}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
