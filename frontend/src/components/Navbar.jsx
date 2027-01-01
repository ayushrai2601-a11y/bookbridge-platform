import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-navy-900 underline decoration-brass-500 decoration-2 underline-offset-8' : 'text-navy-600 hover:text-navy-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-beige-200 bg-beige-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm">
            <BookOpen className="h-5 w-5 text-brass-400" />
          </div>
          <div>
            <span className="font-serif text-xl font-bold tracking-tight text-navy-900">
              BookBridge
            </span>
            <p className="hidden text-[10px] font-semibold uppercase tracking-widest text-navy-500 sm:block">
              Digital Public Library
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/library" className={navLinkClass}>
            Library Catalog
          </NavLink>
          <NavLink to="/exchange" className={navLinkClass}>
            Book Exchange
          </NavLink>
          <NavLink to="/donations" className={navLinkClass}>
            Donate Books
          </NavLink>
          <Link to="/#about" className="text-sm font-semibold text-navy-600 transition-colors hover:text-navy-900">
            About
          </Link>
          <Link to="/#contact" className="text-sm font-semibold text-navy-600 transition-colors hover:text-navy-900">
            Contact
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link
                to={['admin', 'librarian'].includes(user?.role) ? '/admin' : '/dashboard'}
                className="btn-primary py-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-beige-200 text-navy-600 transition hover:bg-beige-100 hover:text-navy-900"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary py-2">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary py-2">
                Join Free
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="rounded-xl border border-beige-200 p-2 text-navy-900 md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-beige-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-800 hover:bg-beige-100">
              Home
            </Link>
            <Link to="/library" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-800 hover:bg-beige-100">
              Library Catalog
            </Link>
            <Link to="/exchange" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-800 hover:bg-beige-100">
              Book Exchange
            </Link>
            <Link to="/donations" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-800 hover:bg-beige-100">
              Donate Books
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-beige-200 pt-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to={['admin', 'librarian'].includes(user?.role) ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    Open Dashboard
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn-secondary w-full">
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
