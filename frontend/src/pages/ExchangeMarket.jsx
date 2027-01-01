import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Repeat,
  Plus,
  Search,
  MapPin,
  Check,
  X,
  Trash2,
  Upload,
  ArrowLeftRight,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useDebounce } from '../hooks/useDebounce';
import BookCover from '../components/BookCover';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ExchangeMarket() {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useNotifications();
  const navigate = useNavigate();

  const [tab, setTab] = useState('browse');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [listings, setListings] = useState([]);
  const [myData, setMyData] = useState({
    myListings: [],
    incomingRequests: [],
    outgoingRequests: [],
  });
  const [loading, setLoading] = useState(true);

  const [showListModal, setShowListModal] = useState(false);
  const [listForm, setListForm] = useState({
    offeredBookTitle: '',
    offeredBookAuthor: '',
    offeredBookCategory: 'Fiction & Literature',
    offeredBookCondition: 'Good',
    offeredBookCover: '',
    offeredBookDescription: '',
    wantedBookTitle: '',
    location: '',
  });
  const [coverFile, setCoverFile] = useState(null);
  const [submittingList, setSubmittingList] = useState(false);

  const [proposeTarget, setProposeTarget] = useState(null);
  const [proposeForm, setProposeForm] = useState({
    requesterBookTitle: '',
    requesterBookAuthor: '',
    requesterBookCondition: 'Good',
    message: '',
  });
  const [submittingPropose, setSubmittingPropose] = useState(false);

  const fetchListings = useCallback(async () => {
    try {
      const { data } = await api.get('/exchanges/listings', {
        params: { search: debouncedSearch, status: 'available' },
      });
      setListings(data.listings || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, toast]);

  const fetchMyExchanges = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await api.get('/exchanges/my');
      setMyData(data);
    } catch {
      // Ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchListings();
    fetchMyExchanges();
  }, [fetchListings, fetchMyExchanges]);

  const handleCreateListing = async (e) => {
    e.preventDefault();
    setSubmittingList(true);
    try {
      const payload = new FormData();
      Object.entries(listForm).forEach(([k, v]) => payload.append(k, v));
      if (coverFile) payload.append('coverImageFile', coverFile);

      const { data } = await api.post('/exchanges/listings', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      setShowListModal(false);
      setListForm({
        offeredBookTitle: '',
        offeredBookAuthor: '',
        offeredBookCategory: 'Fiction & Literature',
        offeredBookCondition: 'Good',
        offeredBookCover: '',
        offeredBookDescription: '',
        wantedBookTitle: '',
        location: '',
      });
      setCoverFile(null);
      fetchListings();
      fetchMyExchanges();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingList(false);
    }
  };

  const handleProposeSwap = async (e) => {
    e.preventDefault();
    if (!proposeTarget) return;
    setSubmittingPropose(true);
    try {
      const { data } = await api.post('/exchanges/requests', {
        listingId: proposeTarget._id,
        ...proposeForm,
      });
      toast.success(data.message);
      setProposeTarget(null);
      setProposeForm({
        requesterBookTitle: '',
        requesterBookAuthor: '',
        requesterBookCondition: 'Good',
        message: '',
      });
      fetchMyExchanges();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingPropose(false);
    }
  };

  const handleRespond = async (requestId, action) => {
    try {
      const { data } = await api.put(`/exchanges/requests/${requestId}/respond`, { action });
      toast.success(data.message);
      fetchListings();
      fetchMyExchanges();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCloseListing = async (id) => {
    try {
      const { data } = await api.delete(`/exchanges/listings/${id}`);
      toast.success(data.message);
      fetchListings();
      fetchMyExchanges();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="bg-library-hero flex flex-col justify-between gap-4 rounded-3xl border border-brass-500/30 p-6 text-white shadow-card-hover sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brass-400">
            Peer-to-Peer Book Swapping
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-white">
            Community Book Exchange
          </h1>
          <p className="mt-1 text-sm text-beige-200">
            List books you have finished reading and trade directly with fellow members.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!isAuthenticated) {
              toast.info('Please sign in to list a book for exchange.');
              navigate('/login');
              return;
            }
            setShowListModal(true);
          }}
          className="btn-brass shrink-0"
        >
          <Plus className="h-4 w-4" />
          List Book for Exchange
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-beige-200 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('browse')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === 'browse'
                ? 'bg-navy-900 text-white'
                : 'border border-beige-200 bg-white text-navy-700 hover:bg-beige-100'
            }`}
          >
            Available Listings ({listings.length})
          </button>
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => setTab('my')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === 'my'
                  ? 'bg-navy-900 text-white'
                  : 'border border-beige-200 bg-white text-navy-700 hover:bg-beige-100'
              }`}
            >
              My Listings &amp; Swap Requests ({myData.incomingRequests.length + myData.outgoingRequests.length})
            </button>
          )}
        </div>

        {tab === 'browse' && (
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exchange listings..."
              className="input-field pl-10"
            />
          </div>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading book exchange..." />
      ) : tab === 'browse' ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.length === 0 ? (
            <div className="card-surface sm:col-span-2 lg:col-span-3 p-12 text-center text-sm text-navy-500">
              No active exchange listings found right now. Be the first to list a book!
            </div>
          ) : (
            listings.map((item, idx) => {
              const isOwn = user && String(item.owner?._id || item.owner) === String(user._id);
              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="card-surface flex flex-col overflow-hidden"
                >
                  <div className="flex gap-4 p-5">
                    <BookCover
                      src={item.offeredBookCover}
                      title={item.offeredBookTitle}
                      author={item.offeredBookAuthor}
                      className="h-36 w-24 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="whitespace-nowrap rounded-md bg-beige-100 px-2 py-0.5 text-[11px] font-bold text-navy-700">
                          {item.offeredBookCondition}
                        </span>
                        <StatusBadge status={item.status} />
                      </div>
                      <h3 className="mt-2 line-clamp-2 font-serif text-lg font-bold text-navy-900">
                        {item.offeredBookTitle}
                      </h3>
                      <p className="text-xs font-medium text-navy-500">{item.offeredBookAuthor}</p>
                      <p className="mt-2 flex items-center gap-1 text-xs text-navy-500">
                        <MapPin className="h-3.5 w-3.5 text-brass-600" />
                        {item.location || 'Community Hub'}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-beige-200 bg-beige-50/70 px-5 py-3 text-xs">
                    <p className="text-navy-600">
                      <span className="font-bold text-navy-900">Looking for:</span>{' '}
                      {item.wantedBookTitle || 'Open to offers'}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-medium text-navy-500">
                        Listed by <strong className="text-navy-800">{item.owner?.name}</strong>
                      </span>
                      {isOwn ? (
                        <button
                          type="button"
                          onClick={() => handleCloseListing(item._id)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Close Listing
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (!isAuthenticated) {
                              toast.info('Please sign in to propose a swap.');
                              navigate('/login');
                              return;
                            }
                            setProposeTarget(item);
                          }}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          Propose Swap
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Incoming Offers */}
          <div className="card-surface p-6">
            <h2 className="font-serif text-xl font-bold text-navy-900">
              Incoming Swap Requests ({myData.incomingRequests.length})
            </h2>
            <div className="mt-4 space-y-3">
              {myData.incomingRequests.length === 0 ? (
                <p className="py-6 text-center text-sm text-navy-400">
                  No incoming exchange requests yet.
                </p>
              ) : (
                myData.incomingRequests.map((req) => (
                  <div key={req._id} className="rounded-xl border border-beige-200 bg-beige-50/50 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-navy-900">
                          {req.requester?.name} offers &ldquo;{req.requesterBookTitle}&rdquo;
                        </p>
                        <p className="text-xs text-navy-500">
                          For your listing: <strong>{req.listing?.offeredBookTitle}</strong> •{' '}
                          {req.requesterBookCondition}
                        </p>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                    {req.message && (
                      <p className="mt-2 rounded-lg bg-white p-2.5 text-xs text-navy-700 border border-beige-200">
                        &ldquo;{req.message}&rdquo;
                      </p>
                    )}
                    {req.status === 'pending' && (
                      <div className="mt-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleRespond(req._id, 'reject')}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRespond(req._id, 'accept')}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept Swap
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Outgoing Offers & My Listings */}
          <div className="space-y-6">
            <div className="card-surface p-6">
              <h2 className="font-serif text-xl font-bold text-navy-900">
                My Sent Requests ({myData.outgoingRequests.length})
              </h2>
              <div className="mt-4 space-y-3">
                {myData.outgoingRequests.length === 0 ? (
                  <p className="py-6 text-center text-sm text-navy-400">
                    You haven&apos;t sent any exchange proposals yet.
                  </p>
                ) : (
                  myData.outgoingRequests.map((req) => (
                    <div
                      key={req._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-beige-200 bg-beige-50/50 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-navy-900">
                          Offered &ldquo;{req.requesterBookTitle}&rdquo; →{' '}
                          {req.listing?.offeredBookTitle}
                        </p>
                        <p className="text-xs text-navy-500">To {req.recipient?.name}</p>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card-surface p-6">
              <h2 className="font-serif text-xl font-bold text-navy-900">
                My Exchange Listings ({myData.myListings.length})
              </h2>
              <div className="mt-4 space-y-3">
                {myData.myListings.length === 0 ? (
                  <p className="py-6 text-center text-sm text-navy-400">
                    You haven&apos;t listed any books for exchange.
                  </p>
                ) : (
                  myData.myListings.map((lst) => (
                    <div
                      key={lst._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-beige-200 bg-beige-50/50 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-navy-900">{lst.offeredBookTitle}</p>
                        <p className="text-xs text-navy-500">{lst.offeredBookAuthor}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={lst.status} />
                        {lst.status === 'available' && (
                          <button
                            type="button"
                            onClick={() => handleCloseListing(lst._id)}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Close listing"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Listing Modal */}
      <Modal
        isOpen={showListModal}
        onClose={() => setShowListModal(false)}
        title="List a Book for Exchange"
        subtitle="Share a book from your personal shelf to trade with community members."
      >
        <form onSubmit={handleCreateListing} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-navy-700">Book Title *</label>
              <input
                type="text"
                required
                value={listForm.offeredBookTitle}
                onChange={(e) => setListForm({ ...listForm, offeredBookTitle: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Author *</label>
              <input
                type="text"
                required
                value={listForm.offeredBookAuthor}
                onChange={(e) => setListForm({ ...listForm, offeredBookAuthor: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Condition</label>
              <select
                value={listForm.offeredBookCondition}
                onChange={(e) => setListForm({ ...listForm, offeredBookCondition: e.target.value })}
                className="input-field"
              >
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Looking For</label>
              <input
                type="text"
                value={listForm.wantedBookTitle}
                onChange={(e) => setListForm({ ...listForm, wantedBookTitle: e.target.value })}
                placeholder="e.g. Any Sci-Fi or Tech book"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Pickup Location</label>
              <input
                type="text"
                value={listForm.location}
                onChange={(e) => setListForm({ ...listForm, location: e.target.value })}
                placeholder="e.g. Central Library Hub"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Cover File</label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-beige-400 bg-beige-50 px-3 py-2 text-xs font-semibold text-navy-700">
                <Upload className="h-4 w-4" />
                <span className="truncate">{coverFile ? coverFile.name : 'Upload image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Or Cover URL</label>
              <input
                type="url"
                value={listForm.offeredBookCover}
                onChange={(e) => setListForm({ ...listForm, offeredBookCover: e.target.value })}
                placeholder="https://..."
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowListModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submittingList} className="btn-primary">
              <Repeat className="h-4 w-4" />
              {submittingList ? 'Publishing...' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Propose Swap Modal */}
      <Modal
        isOpen={Boolean(proposeTarget)}
        onClose={() => setProposeTarget(null)}
        title="Propose Book Exchange"
        subtitle={
          proposeTarget ? `Offer a book in exchange for "${proposeTarget.offeredBookTitle}"` : ''
        }
      >
        <form onSubmit={handleProposeSwap} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-navy-700">
              Your Book Title *
            </label>
            <input
              type="text"
              required
              value={proposeForm.requesterBookTitle}
              onChange={(e) =>
                setProposeForm({ ...proposeForm, requesterBookTitle: e.target.value })
              }
              placeholder="Title of the book you're offering"
              className="input-field"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Author</label>
              <input
                type="text"
                value={proposeForm.requesterBookAuthor}
                onChange={(e) =>
                  setProposeForm({ ...proposeForm, requesterBookAuthor: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Condition</label>
              <select
                value={proposeForm.requesterBookCondition}
                onChange={(e) =>
                  setProposeForm({ ...proposeForm, requesterBookCondition: e.target.value })
                }
                className="input-field"
              >
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-navy-700">Message</label>
            <textarea
              rows={3}
              value={proposeForm.message}
              onChange={(e) => setProposeForm({ ...proposeForm, message: e.target.value })}
              placeholder="Suggest a convenient meetup spot or share notes about your book..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setProposeTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submittingPropose} className="btn-primary">
              Send Swap Proposal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
