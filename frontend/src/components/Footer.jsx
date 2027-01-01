import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-library-hero border-t-4 border-brass-500/50 text-beige-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <BookOpen className="h-5 w-5 text-brass-400" />
            </div>
            <span className="font-serif text-xl font-bold text-white">BookBridge</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-navy-200">
            Empowering communities, students, and schools to share knowledge, reduce book waste,
            and make educational resources accessible to everyone.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-brass-400">Platform</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-200">
            <li>
              <Link to="/library" className="transition hover:text-white">
                Digital Book Library
              </Link>
            </li>
            <li>
              <Link to="/donations" className="transition hover:text-white">
                Donate Books
              </Link>
            </li>
            <li>
              <Link to="/exchange" className="transition hover:text-white">
                Peer Book Exchange
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="transition hover:text-white">
                Member Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-brass-400">Account</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-200">
            <li>
              <Link to="/login" className="transition hover:text-white">
                Sign In
              </Link>
            </li>
            <li>
              <Link to="/register" className="transition hover:text-white">
                Register Member
              </Link>
            </li>
            <li>
              <Link to="/forgot-password" className="transition hover:text-white">
                Forgot Password
              </Link>
            </li>
            <li>
              <Link to="/#how-it-works" className="transition hover:text-white">
                How It Works
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-brass-400">Contact</h4>
          <ul className="mt-4 space-y-3 text-sm text-navy-200">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass-400" />
              <span>Central Civic Library Hub, 120 Knowledge Way</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-brass-400" />
              <span>support@bookbridge.org</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-brass-400" />
              <span>+1 (555) 210-4400</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-navy-300 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} BookBridge – Digital Public Library & Book Exchange System.</p>
          <p>Built for accessible community learning.</p>
        </div>
      </div>
    </footer>
  );
}
