import React, { useCallback, useEffect, useState } from 'react';
import { Check, X, BellRing, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminCirculation() {
  const { toast } = useNotifications();
  const [borrows, setBorrows] = useState([]);
  const [returns, setReturns] = useState([]);
  const [tab, setTab] = useState('pending_borrows');
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('Copy reserved or unavailable.');

  const fetchAll = useCallback(async () => {
    try {
      const [bRes, rRes] = await Promise.all([api.get('/borrows'), api.get('/returns')]);
      setBorrows(bRes.data.borrowRequests || []);
      setReturns(rRes.data.returns || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleApproveBorrow = async (id) => {
    try {
      const { data } = await api.put(`/borrows/${id}/approve`, {});
      toast.success(data.message);
      fetchAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRejectBorrow = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    try {
      const { data } = await api.put(`/borrows/${rejectTarget._id}/reject`, { notes: rejectReason });
      toast.success(data.message);
      setRejectTarget(null);
      fetchAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleVerifyReturn = async (id) => {
    try {
      const { data } = await api.put(`/returns/${id}/verify`, {});
      toast.success(data.message);
      fetchAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemind = async (borrowId) => {
    try {
      const { data } = await api.post(`/borrows/${borrowId}/remind`);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading circulation queues..." />;

  const pendingBorrows = borrows.filter((b) => b.status === 'pending');
  const pendingReturns = returns.filter((r) => r.status === 'pending_verification');
  const overdueBorrows = borrows.filter((b) => b.status === 'overdue');

  const tabs = [
    { id: 'pending_borrows', label: `Borrow Approvals (${pendingBorrows.length})` },
    { id: 'pending_returns', label: `Return Verification (${pendingReturns.length})` },
    { id: 'overdue', label: `Overdue Books (${overdueBorrows.length})` },
    { id: 'all', label: `All Records (${borrows.length})` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
          Circulation Desk
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">
          Borrowing, Returns &amp; Overdue Queue
        </h1>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-beige-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === t.id
                ? 'bg-navy-900 text-white'
                : 'border border-beige-200 bg-white text-navy-700 hover:bg-beige-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'pending_borrows' && (
        <div className="space-y-3">
          {pendingBorrows.length === 0 ? (
            <div className="card-surface p-12 text-center text-sm text-navy-500">
              No pending borrow requests.
            </div>
          ) : (
            pendingBorrows.map((b) => (
              <div
                key={b._id}
                className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-serif text-lg font-bold text-navy-900">{b.book?.title}</h3>
                  <p className="text-xs text-navy-600">
                    Member: <strong>{b.user?.name}</strong> ({b.user?.email}) • Duration:{' '}
                    <strong>{b.durationDays} days</strong>
                  </p>
                  <p className="mt-1 text-xs text-navy-500">
                    Copies available: {b.book?.availableCopies} of {b.book?.totalCopies}
                    {b.notes ? ` • Note: "${b.notes}"` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setRejectReason('Copy reserved or unavailable.');
                      setRejectTarget(b);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <X className="h-4 w-4" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApproveBorrow(b._id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-4 w-4" />
                    Approve Loan
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'pending_returns' && (
        <div className="space-y-3">
          {pendingReturns.length === 0 ? (
            <div className="card-surface p-12 text-center text-sm text-navy-500">
              No pending return verifications.
            </div>
          ) : (
            pendingReturns.map((ret) => (
              <div
                key={ret._id}
                className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-lg font-bold text-navy-900">{ret.book?.title}</h3>
                    <StatusBadge
                      status={ret.lateStatus}
                      customLabel={ret.isLate ? `Late (${ret.daysLate}d)` : 'On Time'}
                    />
                  </div>
                  <p className="mt-1 text-xs text-navy-600">
                    Returned by: <strong>{ret.user?.name}</strong> • Condition:{' '}
                    <strong>{ret.conditionOnReturn}</strong>
                  </p>
                  {ret.notes && <p className="mt-1 text-xs text-navy-500">Notes: {ret.notes}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleVerifyReturn(ret._id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Verify Return &amp; Restock
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'overdue' && (
        <div className="space-y-3">
          {overdueBorrows.length === 0 ? (
            <div className="card-surface p-12 text-center text-sm text-navy-500">
              Zero overdue books right now!
            </div>
          ) : (
            overdueBorrows.map((b) => (
              <div
                key={b._id}
                className="card-surface flex flex-col justify-between gap-4 border-rose-200 bg-rose-50/40 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-serif text-lg font-bold text-navy-900">{b.book?.title}</h3>
                  <p className="text-xs text-navy-700">
                    Member: <strong>{b.user?.name}</strong> ({b.user?.email}) • Due Date:{' '}
                    <span className="font-bold text-rose-700">
                      {new Date(b.dueDate).toLocaleDateString()}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemind(b._id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                >
                  <BellRing className="h-4 w-4" />
                  Send Overdue Notification
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'all' && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige-200 bg-beige-50 text-xs font-bold uppercase text-navy-600">
              <tr>
                <th className="px-5 py-3.5">Book</th>
                <th className="px-5 py-3.5">Member</th>
                <th className="px-5 py-3.5">Borrowed</th>
                <th className="px-5 py-3.5">Due Date</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {borrows.map((b) => (
                <tr key={b._id} className="hover:bg-beige-50/50">
                  <td className="px-5 py-3.5 font-semibold text-navy-900">{b.book?.title}</td>
                  <td className="px-5 py-3.5 text-navy-700">{b.user?.name}</td>
                  <td className="px-5 py-3.5 text-navy-600">
                    {b.borrowDate ? new Date(b.borrowDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-navy-600">
                    {b.dueDate ? new Date(b.dueDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Borrowing Request"
        subtitle={rejectTarget ? `Declining "${rejectTarget.book?.title}" for ${rejectTarget.user?.name}` : ''}
      >
        <form onSubmit={handleRejectBorrow} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
              Reason for Member
            </label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="input-field"
              placeholder="Explain why this request cannot be approved..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRejectTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
