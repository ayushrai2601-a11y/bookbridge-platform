import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  Library,
  BookCheck,
  Gift,
  Repeat,
  Bell,
  UserCircle,
  BarChart3,
  BookPlus,
  ClipboardList,
  FolderKanban,
  Users,
  LogOut,
  Menu,
  X,
  Home,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resolveMediaUrl } from '../services/api';
import NotificationBell from '../components/NotificationBell';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const isStaff = ['admin', 'librarian'].includes(user?.role);
  const isAdmin = user?.role === 'admin';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    navigate(`/library?search=${encodeURIComponent(quickQuery.trim())}`);
    setQuickQuery('');
  };

  const memberLinks = [
    { to: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard, end: true },
    { to: '/library', label: 'Digital Library', icon: Library },
    { to: '/borrowings', label: 'Borrowings & Returns', icon: BookCheck },
    { to: '/donations', label: 'Donate Books', icon: Gift },
    { to: '/exchange', label: 'Book Exchange', icon: Repeat },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile Settings', icon: UserCircle },
  ];

  const staffLinks = [
    { to: '/admin', label: 'Analytics & Reports', icon: BarChart3, end: true },
    { to: '/admin/books', label: 'Manage Catalog', icon: BookPlus },
    { to: '/admin/circulation', label: 'Borrows & Returns', icon: ClipboardList },
    { to: '/admin/donations', label: 'Donation Queue', icon: Gift },
    { to: '/admin/exchanges', label: 'Exchange Monitor', icon: Repeat },
    { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
      isActive
        ? 'bg-white text-navy-900 shadow-sm font-semibold'
        : 'text-navy-200 hover:bg-white/10 hover:text-white'
    }`;

  const SidebarContent = () => (
    <div className="bg-library-sidebar flex h-full flex-col text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
            <BookOpen className="h-5 w-5 text-brass-400" />
          </div>
          <div>
            <p className="font-serif text-lg font-bold leading-none">BookBridge</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-brass-400">
              {user?.role} Portal
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-navy-200 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
        <div>
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-navy-300">
            Reader Workspace
          </p>
          <nav className="space-y-1">
            {memberLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={linkClass}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {isStaff && (
          <div>
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-brass-400">
              Library Operations
            </p>
            <nav className="space-y-1">
              {staffLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={linkClass}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink
                  to="/admin/users"
                  onClick={() => setSidebarOpen(false)}
                  className={linkClass}
                >
                  <Users className="h-4 w-4 shrink-0" />
                  <span>Manage Users</span>
                </NavLink>
              )}
            </nav>
          </div>
        )}
      </div>

      <div className="border-t border-white/10 p-3.5 space-y-1.5">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-navy-200 transition hover:bg-white/10 hover:text-white"
        >
          <Home className="h-4 w-4" />
          <span>Public Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-library-parchment flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
          />
          <div className="relative z-10 w-72 max-w-[82vw]">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-beige-200 bg-beige-50/85 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-beige-200 p-2 text-navy-800 hover:bg-beige-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleQuickSearch} className="relative hidden sm:block">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search library catalog..."
                className="w-64 rounded-xl border border-beige-200 bg-beige-50 py-2 pl-10 pr-4 text-sm text-navy-900 placeholder:text-navy-400 focus:border-navy-700 focus:bg-white focus:outline-none md:w-80"
              />
            </form>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-xl border border-beige-200 bg-beige-50 px-3 py-1.5 transition hover:bg-beige-100"
            >
              {user?.avatar ? (
                <img
                  src={resolveMediaUrl(user.avatar)}
                  alt={user.name}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold leading-none text-navy-900">{user?.name}</p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-navy-500">
                  {user?.role}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
