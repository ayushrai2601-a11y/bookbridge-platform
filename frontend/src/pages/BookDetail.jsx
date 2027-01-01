import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookCheck,
  Calendar,
  Hash,
  Building2,
  Star,
  BookMarked,
  MessageSquarePlus,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import BookCover from '../components/BookCover';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useNotifications();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [durationDays, setDurationDays] = useState(14);
  const [notes, setNotes] = useState('');
  const [borrowing, setBorrowing] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchBook = useCallback(async () => {
    try {
      const { data } = await api.get(`/books/${id}`);
      setBook(data.book);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    fetchBook();
  }, [fetchBook]);

  const handleBorrowRequest = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please sign in to borrow books.');
      navigate('/login');
      return;
    }
    setBorrowing(true);
    try {
      const { data } = await api.post('/borrows', {
        bookId: book._id,
        durationDays,
        notes,
      });
      toast.success(data.message);
      setNotes('');
      navigate('/borrowings');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBorrowing(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please sign in to submit a review.');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/books/${book._id}/reviews`, { rating, comment });
      setBook(data.book);
      setComment('');
      toast.success('Review saved! Thank you for sharing your thoughts.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading book details..." />;
  if (!book) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="font-serif text-2xl font-bold text-navy-900">Book not found</h2>
        <Link to="/library" className="btn-secondary mt-4">
          Back to Library
        </Link>
      </div>
    );
  }

  const isAvailable = (book.availableCopies || 0) > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/library"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-600 transition hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Digital Library
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left Cover */}
        <div className="lg:col-span-4">
          <div className="card-surface overflow-hidden p-4">
            <BookCover
              src={book.coverImage}
              title={book.title}
              author={book.author}
              fit="contain"
              className="h-96 w-full rounded-xl"
            />
            <div className="mt-4 flex items-center justify-between border-t border-beige-200 pt-4 text-sm">
              <span className="font-semibold text-navy-600">Status</span>
              <StatusBadge status={isAvailable ? 'available' : 'borrowed'} />
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="font-semibold text-navy-600">Copies Ready</span>
              <span className="font-bold text-navy-900">
                {book.availableCopies} of {book.totalCopies}
              </span>
            </div>
          </div>
        </div>

        {/* Right Details & Borrow Form */}
        <div className="space-y-6 lg:col-span-8">
          <div className="card-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-beige-100 px-3 py-1 text-xs font-bold text-navy-800">
                {book.category?.name || 'General'}
              </span>
              <div className="flex items-center gap-1 text-sm font-bold text-navy-900">
                <Star className="h-4 w-4 fill-brass-500 text-brass-500" />
                <span>{book.averageRating ? Number(book.averageRating).toFixed(1) : '4.5'}</span>
                <span className="text-xs font-normal text-navy-500">
                  ({book.reviewCount || book.reviews?.length || 0} reviews)
                </span>
              </div>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
              {book.title}
            </h1>
            <p className="mt-1.5 text-lg font-medium text-navy-600">by {book.author}</p>

            <p className="mt-5 text-sm leading-relaxed text-navy-700 sm:text-base">
              {book.description || 'No description available for this title.'}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-beige-50 p-4 sm:grid-cols-4">
              <div>
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-navy-400">
                  <Hash className="h-3 w-3" /> ISBN
                </p>
                <p className="mt-1 font-mono text-xs font-semibold text-navy-900">
                  {book.isbn || 'N/A'}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-navy-400">
                  <Building2 className="h-3 w-3" /> Publisher
                </p>
                <p className="mt-1 text-xs font-semibold text-navy-900">{book.publisher}</p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-navy-400">
                  <Calendar className="h-3 w-3" /> Published
                </p>
                <p className="mt-1 text-xs font-semibold text-navy-900">{book.publicationYear}</p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-navy-400">
                  <BookMarked className="h-3 w-3" /> Total Borrows
                </p>
                <p className="mt-1 text-xs font-semibold text-navy-900">{book.borrowCount || 0}x</p>
              </div>
            </div>

            {/* Borrow Request Box */}
            <form
              onSubmit={handleBorrowRequest}
              className="mt-6 rounded-2xl border border-navy-100 bg-navy-50/50 p-5"
            >
              <h3 className="font-serif text-lg font-bold text-navy-900">Request to Borrow</h3>
              <p className="mt-0.5 text-xs text-navy-600">
                Choose a loan duration and submit your request for librarian approval.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-navy-700">Loan Duration</label>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="input-field"
                  >
                    <option value={7}>7 Days</option>
                    <option value={14}>14 Days (Standard)</option>
                    <option value={21}>21 Days</option>
                    <option value={28}>28 Days</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-navy-700">
                    Pickup Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Picking up tomorrow afternoon"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={!isAvailable || borrowing}
                  className="btn-primary"
                >
                  <BookCheck className="h-4 w-4" />
                  {!isAvailable
                    ? 'Currently Unavailable'
                    : borrowing
                    ? 'Submitting Request...'
                    : 'Request to Borrow'}
                </button>
              </div>
            </form>
          </div>

          {/* Reviews & Ratings */}
          <div className="card-surface p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-navy-900">
              Reader Reviews &amp; Ratings
            </h2>

            <form onSubmit={handleReviewSubmit} className="mt-5 rounded-2xl bg-beige-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
                  Your Rating
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= rating ? 'fill-brass-500 text-brass-500' : 'text-beige-400'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share what you liked or who this book helps most..."
                className="input-field mt-3"
              />
              <div className="mt-3 flex justify-end">
                <button type="submit" disabled={submittingReview} className="btn-secondary py-2">
                  <MessageSquarePlus className="h-4 w-4" />
                  {submittingReview ? 'Posting...' : 'Post Review'}
                </button>
              </div>
            </form>

            <div className="mt-6 space-y-4">
              {!book.reviews?.length ? (
                <p className="text-sm text-navy-400">
                  No written reviews yet. Be the first reader to review this book!
                </p>
              ) : (
                book.reviews.map((rev, i) => (
                  <div
                    key={rev._id || i}
                    className="rounded-xl border border-beige-200 bg-white p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-navy-900">
                        {rev.user?.name || 'Community Reader'}
                      </p>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating ? 'fill-brass-500 text-brass-500' : 'text-beige-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {rev.comment && <p className="mt-2 text-sm text-navy-700">{rev.comment}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
