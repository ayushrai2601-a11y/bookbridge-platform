import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  BookCheck,
  RotateCcw,
  Gift,
  Repeat,
  AlertTriangle,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import StatusBadge from '../components/StatusBadge';
import BookCard from '../components/BookCard';
import BookCover from '../components/BookCover';
import LoadingSpinner from '../components/LoadingSpinner';

export default function UserDashboard() {
  const { user } = useAuth();
  const { toast } = useNotifications();
  const [data, setData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/stats/dashboard'), api.get('/books/recommendations')])
      .then(([dashRes, recRes]) => {
        setData(dashRes.data);
        setRecommendations(recRes.data.books || []);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <LoadingSpinner label="Loading your reading dashboard..." />;

  const s = data?.summary || {};
  const kpis = [
    { label: 'Total Borrowed', value: s.totalBorrowed || 0, icon: BookOpen, color: 'bg-navy-900 text-white' },
    { label: 'Currently Borrowed', value: s.currentlyBorrowed || 0, icon: BookCheck, color: 'bg-navy-100 text-navy-900' },
    { label: 'Pending Returns', value: s.pendingReturns || 0, icon: RotateCcw, color: 'bg-amber-100 text-amber-900' },
    { label: 'My Donations', value: s.donationsCount || 0, icon: Gift, color: 'bg-emerald-100 text-emerald-900' },
    { label: 'Exchange Activity', value: s.exchangeRequestsCount || 0, icon: Repeat, color: 'bg-beige-200 text-navy-900' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-navy-900">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-navy-500">
            Track your active loans, return dates, book donations, and peer exchanges.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/library" className="btn-primary">
            Browse Catalog
          </Link>
          <Link to="/donations" className="btn-secondary">
            Donate a Book
          </Link>
        </div>
      </div>

      {/* Overdue Warning Banner */}
      {data?.overdueLoans?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="text-sm font-bold text-rose-900">
                You have {data.overdueLoans.length} overdue book(s)
              </p>
              <p className="mt-0.5 text-xs text-rose-700">
                Please initiate a return request so other community members can borrow them.
              </p>
            </div>
          </div>
          <Link
            to="/borrowings"
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            Manage Returns
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="card-surface p-5"
          >
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
              <item.icon className="h-5 w-5" />
            </div>
            <p className="mt-4 text-2xl font-extrabold text-navy-900">{item.value}</p>
            <p className="mt-0.5 text-xs font-semibold text-navy-500">{item.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Currently Borrowed & Due Dates */}
        <div className="card-surface p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-beige-200 pb-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-navy-800" />
              <h2 className="font-serif text-xl font-bold text-navy-900">
                Currently Borrowed &amp; Due Dates
              </h2>
            </div>
            <Link to="/borrowings" className="text-xs font-bold text-navy-700 hover:text-brass-600">
              View all
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {!data?.currentlyBorrowed?.length ? (
              <div className="rounded-xl bg-beige-50 p-8 text-center">
                <p className="text-sm font-medium text-navy-500">
                  You have no active borrowed books right now.
                </p>
                <Link to="/library" className="mt-3 inline-block text-xs font-bold text-navy-900 underline">
                  Explore the catalog
                </Link>
              </div>
            ) : (
              data.currentlyBorrowed.map((loan) => (
                <div
                  key={loan._id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-beige-200 bg-beige-50/60 p-3.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <BookCover
                      src={loan.book?.coverImage}
                      title={loan.book?.title}
                      className="h-14 w-11 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/library/${loan.book?._id}`}
                        className="block truncate font-serif text-sm font-bold text-navy-900 hover:underline"
                      >
                        {loan.book?.title}
                      </Link>
                      <p className="text-xs text-navy-500">{loan.book?.author}</p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-navy-600">
                        <Clock className="h-3 w-3" />
                        Due: {loan.dueDate ? new Date(loan.dueDate).toLocaleDateString() : 'TBD'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <StatusBadge status={loan.status} />
                    {['borrowed', 'overdue'].includes(loan.status) && (
                      <Link
                        to="/borrowings"
                        className="text-[11px] font-bold text-navy-800 underline hover:text-brass-600"
                      >
                        Return Book
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activities & Alerts */}
        <div className="card-surface p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-beige-200 pb-4">
            <h2 className="font-serif text-xl font-bold text-navy-900">Recent Activities</h2>
            <Link to="/notifications" className="text-xs font-bold text-navy-700 hover:text-brass-600">
              Notifications
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {!data?.recentActivities?.length ? (
              <p className="py-8 text-center text-sm text-navy-400">No recent activity recorded.</p>
            ) : (
              data.recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-beige-100 bg-beige-50/40 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900">{act.title}</p>
                    <p className="text-[11px] text-navy-400">
                      {new Date(act.date).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={act.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Reading Recommendations */}
      <div>
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-brass-500" />
            <h2 className="font-serif text-2xl font-bold text-navy-900">
              Recommended For Your Shelf
            </h2>
          </div>
          <Link to="/library" className="text-xs font-bold text-navy-700 hover:text-brass-600">
            See more titles →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recommendations.map((book, idx) => (
            <BookCard key={book._id} book={book} index={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}
