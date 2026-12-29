import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, Check, ArrowUpRight } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function Notifications() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification, toast } =
    useNotifications();

  const handleMarkAll = async () => {
    try {
      await markAllAsRead();
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brass-600">Alerts &amp; Updates</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">Notifications</h1>
          <p className="mt-1 text-sm text-navy-500">
            {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button type="button" onClick={handleMarkAll} className="btn-secondary">
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </button>
        )}
      </div>

      <div className="card-surface divide-y divide-beige-100 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-14 text-center">
            <Bell className="mx-auto h-10 w-10 text-navy-300" />
            <p className="mt-3 font-serif text-lg font-bold text-navy-900">You&apos;re all caught up</p>
            <p className="mt-1 text-sm text-navy-500">
              Borrowing approvals, donation updates, due-date reminders, and swap offers appear here.
            </p>
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item._id}
              className={`flex flex-col justify-between gap-4 p-5 transition sm:flex-row sm:items-center ${
                item.isRead ? 'bg-white' : 'bg-navy-50/40'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {!item.isRead && <span className="h-2.5 w-2.5 rounded-full bg-brass-500" />}
                  <h3 className="text-sm font-bold text-navy-900">{item.title}</h3>
                  <span className="rounded-md bg-beige-100 px-2 py-0.5 text-[10px] font-bold uppercase text-navy-600">
                    {item.type?.replace('_', ' ')}
                  </span>
                </div>
                <p className="mt-1 text-sm text-navy-700">{item.message}</p>
                <p className="mt-1 text-xs text-navy-400">
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.link && (
                  <Link
                    to={item.link}
                    onClick={() => !item.isRead && markAsRead(item._id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-beige-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-beige-100"
                  >
                    Open
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                {!item.isRead && (
                  <button
                    type="button"
                    onClick={() => markAsRead(item._id)}
                    className="rounded-xl border border-beige-200 p-2 text-emerald-700 hover:bg-emerald-50"
                    title="Mark as read"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteNotification(item._id)}
                  className="rounded-xl border border-beige-200 p-2 text-rose-600 hover:bg-rose-50"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
