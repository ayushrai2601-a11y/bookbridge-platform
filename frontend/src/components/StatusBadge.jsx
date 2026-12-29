import React from 'react';

const STATUS_MAP = {
  available: { label: 'Available', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  approved: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  accepted: { label: 'Accepted', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  verified: { label: 'Verified', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  returned: { label: 'Returned', cls: 'bg-teal-50 text-teal-700 border-teal-200' },
  on_time: { label: 'On Time', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  borrowed: { label: 'Borrowed', cls: 'bg-navy-50 text-navy-800 border-navy-200' },
  pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  pending_verification: {
    label: 'Pending Verification',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  return_requested: { label: 'Return Requested', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  overdue: { label: 'Overdue', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  late: { label: 'Late Return', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  rejected: { label: 'Rejected', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  exchanged: { label: 'Exchanged', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
  completed: { label: 'Completed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  closed: { label: 'Closed', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  unavailable: { label: 'Unavailable', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export default function StatusBadge({ status, customLabel }) {
  const key = String(status || '').toLowerCase();
  const cfg = STATUS_MAP[key] || {
    label: status || 'Unknown',
    cls: 'bg-beige-100 text-navy-700 border-beige-300',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${cfg.cls}`}
    >
      {customLabel || cfg.label}
    </span>
  );
}
