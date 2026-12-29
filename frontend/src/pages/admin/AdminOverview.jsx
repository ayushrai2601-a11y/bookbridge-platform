import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  BookOpen,
  Users,
  BookCheck,
  AlertTriangle,
  Gift,
  RotateCcw,
  Repeat,
  Download,
  BellRing,
} from 'lucide-react';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

export default function AdminOverview() {
  const { toast } = useNotifications();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setData(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleSendReminder = async (borrowId) => {
    try {
      const res = await api.post(`/borrows/${borrowId}/remind`);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Titles', data.kpis.totalTitles],
      ['Total Copies', data.kpis.totalCopies],
      ['Available Copies', data.kpis.availableCopies],
      ['Registered Users', data.kpis.totalUsers],
      ['Active Borrows', data.kpis.activeBorrows],
      ['Pending Borrows', data.kpis.pendingBorrows],
      ['Overdue Loans', data.kpis.overdueCount],
      ['Pending Donations', data.kpis.pendingDonations],
      ['Pending Returns', data.kpis.pendingReturns],
      ['Completed Exchanges', data.kpis.completedExchanges],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookbridge-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Library analytics report downloaded (CSV).');
  };

  if (loading) return <LoadingSpinner label="Loading library analytics..." />;

  const k = data?.kpis || {};
  const kpiCards = [
    { label: 'Catalog Titles', value: k.totalTitles, sub: `${k.availableCopies}/${k.totalCopies} copies ready`, icon: BookOpen, link: '/admin/books' },
    { label: 'Active Loans', value: k.activeBorrows, sub: `${k.pendingBorrows} awaiting approval`, icon: BookCheck, link: '/admin/circulation' },
    { label: 'Overdue Books', value: k.overdueCount, sub: 'Needs member follow-up', icon: AlertTriangle, link: '/admin/circulation', alert: k.overdueCount > 0 },
    { label: 'Pending Donations', value: k.pendingDonations, sub: `${k.approvedDonations} approved total`, icon: Gift, link: '/admin/donations' },
    { label: 'Pending Returns', value: k.pendingReturns, sub: 'Desk verification queue', icon: RotateCcw, link: '/admin/circulation' },
    { label: 'Active Swaps', value: k.activeListings, sub: `${k.completedExchanges} completed swaps`, icon: Repeat, link: '/admin/exchanges' },
    { label: 'Registered Users', value: k.totalUsers, sub: 'Members, Librarians, Admins', icon: Users, link: '/admin/users' },
  ];

  const COLORS = ['#0F2547', '#C89B3C', '#2B5B84', '#7A542E', '#5B4B8A', '#276749'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
            Control Center
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">
            Library Analytics &amp; Reports
          </h1>
          <p className="mt-1 text-sm text-navy-500">
            Real-time overview of circulation, donations, overdue books, and community exchanges.
          </p>
        </div>

        <button type="button" onClick={handleExportCsv} className="btn-primary">
          <Download className="h-4 w-4" />
          Export CSV Report
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((item) => (
          <Link
            key={item.label}
            to={item.link}
            className={`card-surface p-5 transition hover:-translate-y-0.5 hover:shadow-card-hover ${
              item.alert ? 'border-rose-300 bg-rose-50/40' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-navy-500">
                {item.label}
              </span>
              <item.icon className={`h-5 w-5 ${item.alert ? 'text-rose-600' : 'text-navy-700'}`} />
            </div>
            <p className="mt-3 text-3xl font-extrabold text-navy-900">{item.value ?? 0}</p>
            <p className="mt-1 text-xs text-navy-500">{item.sub}</p>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-surface min-w-0 p-6 lg:col-span-7">
          <h2 className="font-serif text-xl font-bold text-navy-900">
            Monthly Circulation Trends
          </h2>
          <p className="mt-0.5 text-xs text-navy-500">
            Borrowings, donations, and peer exchanges over the past 6 months
          </p>
          <div className="mt-6 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={data?.monthlyTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DAC3" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#1B3763' }} />
                <YAxis tick={{ fontSize: 12, fill: '#1B3763' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="borrowings" name="Borrowings" fill="#0F2547" radius={[6, 6, 0, 0]} />
                <Bar dataKey="donations" name="Donations" fill="#C89B3C" radius={[6, 6, 0, 0]} />
                <Bar dataKey="exchanges" name="Exchanges" fill="#35619F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface min-w-0 p-6 lg:col-span-5">
          <h2 className="font-serif text-xl font-bold text-navy-900">Catalog by Category</h2>
          <p className="mt-0.5 text-xs text-navy-500">Distribution of titles across genres</p>
          <div className="mt-6 h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={data?.categoryDistribution || []}
                  dataKey="books"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {(data?.categoryDistribution || []).map((entry, idx) => (
                    <Cell key={entry.name} fill={entry.color || COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Overdue Tracker + Recent Borrows */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between border-b border-beige-200 pb-4">
            <h2 className="font-serif text-xl font-bold text-navy-900">Overdue Books Watchlist</h2>
            <Link to="/admin/circulation" className="text-xs font-bold text-navy-700 hover:underline">
              Full Queue →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {!data?.overdueLoans?.length ? (
              <p className="py-8 text-center text-sm text-navy-400">
                No overdue books right now. Great circulation health!
              </p>
            ) : (
              data.overdueLoans.map((loan) => (
                <div
                  key={loan._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/40 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-bold text-navy-900">{loan.book?.title}</p>
                    <p className="text-xs text-navy-600">
                      Borrower: <strong>{loan.user?.name}</strong> • Due{' '}
                      {new Date(loan.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSendReminder(loan._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    Send Reminder
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between border-b border-beige-200 pb-4">
            <h2 className="font-serif text-xl font-bold text-navy-900">Recent Circulation</h2>
            <Link to="/admin/circulation" className="text-xs font-bold text-navy-700 hover:underline">
              Manage All →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.recentBorrows || []).map((b) => (
              <div
                key={b._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-beige-200 bg-beige-50/50 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy-900">{b.book?.title}</p>
                  <p className="text-xs text-navy-500">
                    {b.user?.name} • {new Date(b.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
