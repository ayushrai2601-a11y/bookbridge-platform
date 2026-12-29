import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminCategories() {
  const { toast } = useNotifications();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', color: '#0F2547' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const { data } = await api.put(`/categories/${editingId}`, form);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/categories', form);
        toast.success(data.message);
      }
      setModalOpen(false);
      setForm({ name: '', description: '', color: '#0F2547' });
      setEditingId(null);
      fetchCategories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const { data } = await api.delete(`/categories/${deleteTarget._id}`);
      toast.success(data.message);
      setDeleteTarget(null);
      fetchCategories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading categories..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brass-600">Taxonomy</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">Book Categories</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm({ name: '', description: '', color: '#0F2547' });
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat._id} className="card-surface flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="inline-block h-3.5 w-3.5 rounded-full"
                  style={{ backgroundColor: cat.color || '#0F2547' }}
                />
                <span className="rounded-full bg-beige-100 px-2.5 py-0.5 text-xs font-bold text-navy-800">
                  {cat.bookCount || 0} book(s)
                </span>
              </div>
              <h3 className="mt-3 font-serif text-xl font-bold text-navy-900">{cat.name}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-navy-600">
                {cat.description || 'No description provided.'}
              </p>
            </div>
            <div className="mt-4 flex justify-end gap-2 border-t border-beige-200 pt-3">
              <button
                type="button"
                onClick={() => {
                  setEditingId(cat._id);
                  setForm({
                    name: cat.name,
                    description: cat.description || '',
                    color: cat.color || '#0F2547',
                  });
                  setModalOpen(true);
                }}
                className="rounded-lg p-1.5 text-navy-600 hover:bg-beige-100"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(cat)}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Category' : 'Add Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-navy-700">Category Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-navy-700">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-navy-700">Theme Color</label>
            <input
              type="color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="h-10 w-20 cursor-pointer rounded-lg border border-beige-300"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Category
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category"
        subtitle={deleteTarget ? `Delete "${deleteTarget.name}"?` : ''}
      >
        <p className="text-sm text-navy-600">
          Categories linked to existing books cannot be deleted until those books are reassigned.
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
            Delete Category
          </button>
        </div>
      </Modal>
    </div>
  );
}
