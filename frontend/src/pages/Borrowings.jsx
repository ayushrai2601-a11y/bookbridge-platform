import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCheck, RotateCcw, Clock, AlertTriangle, XCircle } from 'lucide-react';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import BookCover from '../components/BookCover';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Borrowings() {
  const { toast } = useNotifications();
  const [borrows, setBorrows] = useState([]);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');

  const [returnTarget, setReturnTarget] = useState(null);
  const [conditionOnReturn, setConditionOnReturn] = useState('Good');
  const [returnNotes, setReturnNotes] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [bRes, rRes] = await Promise.all([api.get('/borrows/my'), api.get('/returns/my')]);
      setBorrows(bRes.data.borrowRequests || []);
      setReturns(rRes.data.returns || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCancelPending = async (id) => {
    try {
      const { data } = await api.put(`/borrows/${id}/cancel`);
      toast.success(data.message);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    if (!returnTarget) return;
    setSubmittingReturn(true);
    try {
      const { data } = await api.post('/returns', {
        borrowRequestId: returnTarget._id,
        conditionOnReturn,
        notes: returnNotes,
      });
      toast.success(data.message);
      setReturnTarget(null);
      setReturnNotes('');
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your borrowings & returns..." />;

  const activeLoans = borrows.filter((b) =>
    ['borrowed', 'overdue', 'return_requested'].includes(b.status)
  );
  const pendingLoans = borrows.filter((b) => b.status === 'pending');
  const historyLoans = borrows.filter((b) =>
    ['returned', 'rejected', 'cancelled'].includes(b.status)
  );

  const tabs = [
    { id: 'active', label: `Active Loans (${activeLoans.length})` },
    { id: 'pending', label: `Pending Requests (${pendingLoans.length})` },
    { id: 'history', label: `Borrowing History (${historyLoans.length})` },
    { id: 'returns', label: `Return History (${returns.length})` },
  ];

  const getDaysRemainingText = (dueDateStr) => {
    if (!dueDateStr) return '';
    const diff = Math.ceil((new Date(dueDateStr).getTime() - Date.now()) / 86400000);
    if (diff < 0) return `${Math.abs(diff)} day(s) overdue`;
    if (diff === 0) return 'Due today';
    return `${diff} day(s) remaining`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
            Circulation History
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">
            My Borrowings &amp; Returns
          </h1>
        </div>
        <Link to="/library" className="btn-primary">
          Borrow Another Book
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-beige-200 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-navy-900 text-white shadow-sm'
                : 'bg-white text-navy-700 border border-beige-200 hover:bg-beige-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Loans Tab */}
      {activeTab === 'active' && (
        <div className="grid gap-4 md:grid-cols-2">
          {activeLoans.length === 0 ? (
            <div className="card-surface md:col-span-2 p-12 text-center text-sm text-navy-500">
              No active borrowed books. Explore the Digital Library to borrow a title!
            </div>
          ) : (
            activeLoans.map((loan) => (
              <div
                key={loan._id}
                className={`card-surface flex gap-4 p-5 ${
                  loan.status === 'overdue' ? 'border-rose-300 bg-rose-50/30' : ''
                }`}
              >
                <BookCover
                  src={loan.book?.coverImage}
                  title={loan.book?.title}
                  className="h-28 w-20 shrink-0 rounded-xl"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/library/${loan.book?._id}`}
                        className="truncate font-serif text-lg font-bold text-navy-900 hover:underline"
                      >
                        {loan.book?.title}
                      </Link>
                      <StatusBadge status={loan.status} />
                    </div>
                    <p className="text-xs text-navy-500">{loan.book?.author}</p>
                    <div className="mt-2 space-y-1 text-xs text-navy-700">
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-navy-400" />
                        Due Date: <span className="font-bold">{new Date(loan.dueDate).toLocaleDateString()}</span>
                      </p>
                      <p
                        className={`flex items-center gap-1.5 font-semibold ${
                          loan.status === 'overdue' ? 'text-rose-600' : 'text-navy-600'
                        }`}
                      >
                        {loan.status === 'overdue' && <AlertTriangle className="h-3.5 w-3.5" />}
                        {getDaysRemainingText(loan.dueDate)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end">
                    {['borrowed', 'overdue'].includes(loan.status) ? (
                      <button
                        type="button"
                        onClick={() => {
                          setReturnTarget(loan);
                          setConditionOnReturn('Good');
                        }}
                        className="btn-primary py-2 text-xs"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Request Return
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-indigo-700">
                        Awaiting librarian verification...
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Pending Requests Tab */}
      {activeTab === 'pending' && (
        <div className="space-y-3">
          {pendingLoans.length === 0 ? (
            <div className="card-surface p-12 text-center text-sm text-navy-500">
              No pending borrow requests.
            </div>
          ) : (
            pendingLoans.map((loan) => (
              <div
                key={loan._id}
                className="card-surface flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <BookCover
                    src={loan.book?.coverImage}
                    title={loan.book?.title}
                    className="h-16 w-12 shrink-0 rounded-lg"
                  />
                  <div>
                    <Link
                      to={`/library/${loan.book?._id}`}
                      className="font-serif text-base font-bold text-navy-900 hover:underline"
                    >
                      {loan.book?.title}
                    </Link>
                    <p className="text-xs text-navy-500">
                      Requested {loan.durationDays} days •{' '}
                      {new Date(loan.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={loan.status} />
                  <button
                    type="button"
                    onClick={() => handleCancelPending(loan._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Borrowing History Tab */}
      {activeTab === 'history' && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige-200 bg-beige-50 text-xs font-bold uppercase text-navy-600">
              <tr>
                <th className="px-5 py-3.5">Book</th>
                <th className="px-5 py-3.5">Borrowed</th>
                <th className="px-5 py-3.5">Returned</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {historyLoans.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-navy-400">
                    No past borrowing records yet.
                  </td>
                </tr>
              ) : (
                historyLoans.map((loan) => (
                  <tr key={loan._id} className="hover:bg-beige-50/60">
                    <td className="px-5 py-3.5 font-semibold text-navy-900">
                      {loan.book?.title || 'Book'}
                    </td>
                    <td className="px-5 py-3.5 text-navy-600">
                      {loan.borrowDate ? new Date(loan.borrowDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-navy-600">
                      {loan.returnDate ? new Date(loan.returnDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={loan.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Return History Tab */}
      {activeTab === 'returns' && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige-200 bg-beige-50 text-xs font-bold uppercase text-navy-600">
              <tr>
                <th className="px-5 py-3.5">Book</th>
                <th className="px-5 py-3.5">Condition</th>
                <th className="px-5 py-3.5">Timeliness</th>
                <th className="px-5 py-3.5">Verification</th>
                <th className="px-5 py-3.5">Verified Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {returns.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-navy-400">
                    No return records yet.
                  </td>
                </tr>
              ) : (
                returns.map((ret) => (
                  <tr key={ret._id} className="hover:bg-beige-50/60">
                    <td className="px-5 py-3.5 font-semibold text-navy-900">{ret.book?.title}</td>
                    <td className="px-5 py-3.5 text-navy-700">{ret.conditionOnReturn}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        status={ret.lateStatus}
                        customLabel={
                          ret.isLate ? `Late (${ret.daysLate}d)` : 'On Time'
                        }
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={ret.status} />
                    </td>
                    <td className="px-5 py-3.5 text-navy-600">
                      {ret.verifiedAt ? new Date(ret.verifiedAt).toLocaleDateString() : 'Pending'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Request Return Modal */}
      <Modal
        isOpen={Boolean(returnTarget)}
        onClose={() => setReturnTarget(null)}
        title="Submit Book Return"
        subtitle={returnTarget ? `Returning "${returnTarget.book?.title}"` : ''}
      >
        <form onSubmit={handleReturnSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
              Book Condition on Return
            </label>
            <select
              value={conditionOnReturn}
              onChange={(e) => setConditionOnReturn(e.target.value)}
              className="input-field"
            >
              <option value="New">New</option>
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Damaged">Damaged (Needs Repair)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
              Return Notes (Optional)
            </label>
            <textarea
              rows={3}
              value={returnNotes}
              onChange={(e) => setReturnNotes(e.target.value)}
              placeholder="e.g. Dropped off at central circulation desk..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setReturnTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submittingReturn} className="btn-primary">
              <BookCheck className="h-4 w-4" />
              {submittingReturn ? 'Submitting...' : 'Confirm Return Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
