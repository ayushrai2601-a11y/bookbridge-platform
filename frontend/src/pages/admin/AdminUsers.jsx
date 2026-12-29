import React, { useCallback, useEffect, useState } from 'react';
import { Trash2, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { toast } = useNotifications();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/users', { params: { role: roleFilter } });
      setUsers(data.users || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, toast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleUpdateUser = async (id, payload) => {
    try {
      const { data } = await api.put(`/admin/users/${id}`, payload);
      toast.success(data.message);
      fetchUsers();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteUserConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const { data } = await api.delete(`/admin/users/${deleteTarget._id}`);
      toast.success(data.message);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
            Access Control
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">Manage Users</h1>
        </div>
        <div className="flex gap-2">
          {['all', 'member', 'librarian', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition ${
                roleFilter === r
                  ? 'bg-navy-900 text-white'
                  : 'border border-beige-200 bg-white text-navy-700 hover:bg-beige-100'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading user directory..." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige-200 bg-beige-50 text-xs font-bold uppercase text-navy-600">
              <tr>
                <th className="px-5 py-3.5">Member</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {users.map((u) => {
                const isSelf = String(u._id) === String(currentUser?._id);
                return (
                  <tr key={u._id} className="hover:bg-beige-50/50">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-navy-900">
                        {u.name}{' '}
                        {isSelf && (
                          <span className="ml-1 rounded bg-navy-100 px-1.5 py-0.5 text-[10px] font-bold text-navy-800">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-navy-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) => handleUpdateUser(u._id, { role: e.target.value })}
                        className="rounded-lg border border-beige-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900 disabled:opacity-60"
                      >
                        <option value="member">Member</option>
                        <option value="librarian">Librarian</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleUpdateUser(u._id, { isActive: !u.isActive })}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                          u.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        } disabled:opacity-60`}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {u.isActive ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-navy-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
                          className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                          title="Delete user"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete User Account"
        subtitle={deleteTarget ? `Permanently delete "${deleteTarget.name}" (${deleteTarget.email})?` : ''}
      >
        <p className="text-sm text-navy-600">
          Users with active borrowed books cannot be deleted until all loans are returned.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDeleteUserConfirm}
            className="inline-flex items-center rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Delete User
          </button>
        </div>
      </Modal>
    </div>
  );
}
