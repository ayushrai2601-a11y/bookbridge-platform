import React, { useCallback, useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import BookCover from '../../components/BookCover';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminDonations() {
  const { toast } = useNotifications();
  const [donations, setDonations] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');

  const fetchDonations = useCallback(async () => {
    try {
      const { data } = await api.get('/donations', { params: { status: filter } });
      setDonations(data.donations || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, toast]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const openReviewModal = (don, status) => {
    setReviewNotes(
      status === 'approved'
        ? 'Approved and added to the public library catalog.'
        : 'Book condition or duplicate policy not met.'
    );
    setReviewModal({ don, status });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewModal) return;
    try {
      const { data } = await api.put(`/donations/${reviewModal.don._id}/review`, {
        status: reviewModal.status,
        reviewNotes,
      });
      toast.success(data.message);
      setReviewModal(null);
      fetchDonations();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
            Community Drives
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">Donation Approvals</h1>
        </div>
        <div className="flex gap-2">
          {['pending', 'approved', 'rejected', 'all'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition ${
                filter === st
                  ? 'bg-navy-900 text-white'
                  : 'border border-beige-200 bg-white text-navy-700 hover:bg-beige-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading donations..." />
      ) : donations.length === 0 ? (
        <div className="card-surface p-12 text-center text-sm text-navy-500">
          No donations matching &ldquo;{filter}&rdquo;.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {donations.map((don) => (
            <div key={don._id} className="card-surface flex gap-4 p-5">
              <BookCover
                src={don.coverImage}
                title={don.title}
                className="h-32 w-24 shrink-0 rounded-xl"
              />
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-serif text-lg font-bold text-navy-900">
                      {don.title}
                    </h3>
                    <StatusBadge status={don.status} />
                  </div>
                  <p className="text-xs text-navy-500">
                    {don.author} • {don.category?.name} • Condition: <strong>{don.condition}</strong>
                  </p>
                  <p className="mt-1 text-xs text-navy-600">
                    Donor: <strong>{don.donor?.name}</strong> ({don.donor?.email})
                  </p>
                  {don.description && (
                    <p className="mt-2 line-clamp-2 text-xs text-navy-700">{don.description}</p>
                  )}
                </div>

                {don.status === 'pending' ? (
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openReviewModal(don, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => openReviewModal(don, 'approved')}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve &amp; Add to Catalog
                    </button>
                  </div>
                ) : (
                  don.reviewNotes && (
                    <p className="mt-3 text-xs italic text-navy-500">Note: {don.reviewNotes}</p>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(reviewModal)}
        onClose={() => setReviewModal(null)}
        title={reviewModal?.status === 'approved' ? 'Approve Book Donation' : 'Reject Book Donation'}
        subtitle={reviewModal ? `"${reviewModal.don.title}" by ${reviewModal.don.author}` : ''}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
              Notes for Donor
            </label>
            <textarea
              rows={3}
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewModal(null)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              className={
                reviewModal?.status === 'approved'
                  ? 'btn-primary'
                  : 'inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700'
              }
            >
              {reviewModal?.status === 'approved' ? 'Confirm Approval' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
