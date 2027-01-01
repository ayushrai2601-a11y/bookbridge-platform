import React, { useCallback, useEffect, useState } from 'react';
import { Gift, Upload, CheckCircle2, Clock } from 'lucide-react';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import StatusBadge from '../components/StatusBadge';
import BookCover from '../components/BookCover';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DonateBook() {
  const { toast } = useNotifications();
  const [categories, setCategories] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    author: '',
    isbn: '',
    category: '',
    publisher: '',
    publicationYear: new Date().getFullYear(),
    condition: 'Good',
    coverImage: '',
    description: '',
  });
  const [coverFile, setCoverFile] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const [catRes, donRes] = await Promise.all([api.get('/categories'), api.get('/donations/my')]);
      const cats = catRes.data.categories || [];
      setCategories(cats);
      if (cats.length > 0 && !form.category) {
        setForm((prev) => ({ ...prev, category: cats[0]._id }));
      }
      setDonations(donRes.data.donations || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => payload.append(k, v));
      if (coverFile) payload.append('coverImageFile', coverFile);

      const { data } = await api.post('/donations', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      setForm((prev) => ({
        ...prev,
        title: '',
        author: '',
        isbn: '',
        publisher: '',
        coverImage: '',
        description: '',
      }));
      setCoverFile(null);
      fetchAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading donation portal..." />;

  return (
    <div className="space-y-8">
      <div className="bg-library-hero rounded-3xl border border-brass-500/30 p-6 text-white shadow-card-hover sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brass-400">
          Community Contribution
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-white">Donate a Book</h1>
        <p className="mt-1 text-sm text-beige-200">
          Contribute books to our public catalog. Once approved by a librarian, your book becomes
          available for students and readers to borrow.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Donation Form */}
        <form onSubmit={handleSubmit} className="card-surface space-y-5 p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-2.5 border-b border-beige-200 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-brass-400">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-navy-900">Donation Submission Form</h2>
              <p className="text-xs text-navy-500">All fields marked * are required</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Book Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Introduction to Algorithms"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Author Name *
              </label>
              <input
                type="text"
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                placeholder="e.g. Thomas H. Cormen"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                ISBN (Optional)
              </label>
              <input
                type="text"
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                placeholder="e.g. 9780262046305"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Category *
              </label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Book Condition *
              </label>
              <select
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                className="input-field"
              >
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Publisher
              </label>
              <input
                type="text"
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                placeholder="MIT Press"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Publication Year
              </label>
              <input
                type="number"
                value={form.publicationYear}
                onChange={(e) => setForm({ ...form, publicationYear: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Upload Cover Image
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-beige-400 bg-beige-50 px-4 py-2.5 text-xs font-semibold text-navy-700 hover:bg-beige-100">
                <Upload className="h-4 w-4" />
                <span className="truncate">{coverFile ? coverFile.name : 'Choose image file'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Or Cover Image URL
              </label>
              <input
                type="url"
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                placeholder="https://..."
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Donation Description &amp; Notes
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Briefly describe the book's condition, edition, or why you recommend it..."
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={submitting} className="btn-primary">
              <Gift className="h-4 w-4" />
              {submitting ? 'Submitting Donation...' : 'Submit Donation'}
            </button>
          </div>
        </form>

        {/* Donation History */}
        <div className="space-y-4 lg:col-span-5">
          <div className="card-surface p-6">
            <h2 className="font-serif text-xl font-bold text-navy-900">Your Donation History</h2>
            <p className="mt-1 text-xs text-navy-500">
              Track approval status and librarian review notes.
            </p>

            <div className="mt-5 space-y-3">
              {donations.length === 0 ? (
                <div className="rounded-xl bg-beige-50 p-8 text-center text-sm text-navy-500">
                  You haven&apos;t submitted any book donations yet.
                </div>
              ) : (
                donations.map((don) => (
                  <div
                    key={don._id}
                    className="flex gap-3.5 rounded-xl border border-beige-200 bg-beige-50/50 p-3.5"
                  >
                    <BookCover
                      src={don.coverImage}
                      title={don.title}
                      className="h-20 w-14 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate font-serif text-sm font-bold text-navy-900">
                          {don.title}
                        </h3>
                        <StatusBadge status={don.status} />
                      </div>
                      <p className="text-xs text-navy-500">
                        {don.author} • {don.condition}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-navy-400">
                        {don.status === 'approved' ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        Submitted {new Date(don.createdAt).toLocaleDateString()}
                      </p>
                      {don.reviewNotes && (
                        <p className="mt-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs text-navy-700 border border-beige-200">
                          Reviewer: {don.reviewNotes}
                        </p>
                      )}
                    </div>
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
