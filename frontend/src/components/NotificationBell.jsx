import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNotifications } from '../context/NotificationContext';

export default function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const recent = notifications.slice(0, 6);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-beige-200 bg-white text-navy-800 transition hover:bg-beige-100"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brass-500 px-1 text-[11px] font-bold text-white shadow">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-beige-200 bg-white shadow-2xl sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-beige-200 bg-beige-50 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-navy-900">Notifications</p>
                <p className="text-xs text-navy-500">{unreadCount} unread</p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-navy-700 hover:bg-beige-200"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 divide-y divide-beige-100 overflow-y-auto">
              {recent.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-navy-400">
                  No notifications yet.
                </div>
              ) : (
                recent.map((item) => (
                  <Link
                    key={item._id}
                    to={item.link || '/notifications'}
                    onClick={() => {
                      if (!item.isRead) markAsRead(item._id);
                      setOpen(false);
                    }}
                    className={`block px-4 py-3 transition hover:bg-beige-50 ${
                      item.isRead ? 'bg-white' : 'bg-navy-50/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-navy-900">{item.title}</p>
                      {!item.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brass-500" />}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-navy-600">{item.message}</p>
                    <p className="mt-1 text-[10px] text-navy-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </Link>
                ))
              )}
            </div>

            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block border-t border-beige-200 bg-beige-50 py-2.5 text-center text-xs font-semibold text-navy-800 hover:bg-beige-100"
            >
              View all notifications
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
