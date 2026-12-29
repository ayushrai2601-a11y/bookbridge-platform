import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Upload } from 'lucide-react';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { useDebounce } from '../../hooks/useDebounce';
import BookCover from '../../components/BookCover';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';

const EMPTY_BOOK = {
  title: '',
  author: '',
  isbn: '',
  category: '',
  publisher: '',
  publicationYear: new Date().getFullYear(),
  totalCopies: 1,
  coverImage: '',
  description: '',
  isFeatured: false,
};

export default function AdminBooks() {
  const { toast } = useNotifications();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_BOOK);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchBooksAndCats = useCallback(async () => {
    try {
      const [bRes, cRes] = await Promise.all([
        api.get('/books', { params: { search: debouncedSearch, limit: 50 } }),
        api.get('/categories'),
      ]);
      setBooks(bRes.data.books || []);
      const cats = cRes.data.categories || [];
      setCategories(cats);
      if (cats.length > 0 && !form.category) {
        setForm((prev) => ({ ...prev, category: cats[0]._id }));
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, toast]);

  useEffect(() => {
    fetchBooksAndCats();
  }, [fetchBooksAndCats]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_BOOK, category: categories[0]?._id || '' });
    setCoverFile(null);
    setModalOpen(true);
  };

  const openEdit = (book) => {
    setEditingId(book._id);
    setForm({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      category: book.category?._id || book.category || categories[0]?._id || '',
      publisher: book.publisher || '',
      publicationYear: book.publicationYear || new Date().getFullYear(),
      totalCopies: book.totalCopies || 1,
      coverImage: book.coverImage || '',
      description: book.description || '',
      isFeatured: Boolean(book.isFeatured),
    });
    setCoverFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => payload.append(k, v));
      if (coverFile) payload.append('coverImageFile', coverFile);

      if (editingId) {
        const { data } = await api.put(`/books/${editingId}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message);
      } else {
        const { data } = await api.post('/books', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message);
      }
      setModalOpen(false);
      fetchBooksAndCats();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const { data } = await api.delete(`/books/${deleteTarget._id}`);
      toast.success(data.message);
      setDeleteTarget(null);
      fetchBooksAndCats();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
            Catalog Management
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">Manage Books</h1>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add New Book
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter catalog by title, author, ISBN..."
          className="input-field pl-10"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading catalog inventory..." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige-200 bg-beige-50 text-xs font-bold uppercase text-navy-600">
              <tr>
                <th className="px-5 py-3.5">Book</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">ISBN</th>
                <th className="px-5 py-3.5">Copies</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {books.map((book) => (
                <tr key={book._id} className="hover:bg-beige-50/50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <BookCover
                        src={book.coverImage}
                        title={book.title}
                        className="h-12 w-9 shrink-0 rounded-md"
                      />
                      <div>
                        <p className="font-serif font-bold text-navy-900">{book.title}</p>
                        <p className="text-xs text-navy-500">{book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-navy-700">
                    {book.category?.name || 'General'}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-navy-600">
                    {book.isbn || '—'}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-navy-800">
                    {book.availableCopies} / {book.totalCopies}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge
                      status={book.availableCopies > 0 ? 'available' : 'borrowed'}
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(book)}
                        className="rounded-lg p-2 text-navy-600 hover:bg-beige-100 hover:text-navy-900"
                        title="Edit Book"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(book)}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                        title="Delete Book"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Book Details' : 'Add Book to Catalog'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-navy-700">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Author *</label>
              <input
                type="text"
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">ISBN</label>
              <input
                type="text"
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Category *</label>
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
              <label className="mb-1 block text-xs font-bold text-navy-700">Total Copies *</label>
              <input
                type="number"
                min={1}
                required
                value={form.totalCopies}
                onChange={(e) => setForm({ ...form, totalCopies: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Publisher</label>
              <input
                type="text"
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Publication Year</label>
              <input
                type="number"
                value={form.publicationYear}
                onChange={(e) => setForm({ ...form, publicationYear: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Cover Upload</label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-beige-400 bg-beige-50 px-3 py-2 text-xs font-semibold text-navy-700">
                <Upload className="h-4 w-4" />
                <span className="truncate">{coverFile ? coverFile.name : 'Upload cover'}</span>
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
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-navy-700">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-navy-800">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="h-4 w-4 rounded border-beige-300 text-navy-900"
                />
                Feature this book on the Landing Page
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Book"
        subtitle={deleteTarget ? `Remove "${deleteTarget.title}" from the catalog?` : ''}
      >
        <p className="text-sm text-navy-600">
          This action permanently deletes this catalog entry. Books with active loans cannot be
          deleted.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDeleteConfirm}
            className="inline-flex items-center rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Delete Book
          </button>
        </div>
      </Modal>
    </div>
  );
}
