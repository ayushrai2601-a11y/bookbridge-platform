import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, LogIn, Shield, UserCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function Login() {
  const { login } = useAuth();
  const { toast } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const performLogin = async (loginEmail, loginPass) => {
    setSubmitting(true);
    try {
      const user = await login(loginEmail, loginPass);
      toast.success(`Welcome back, ${user.name}!`);
      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else if (['admin', 'librarian'].includes(user.role)) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(email, password);
  };

  const showDemoLogins =
    import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true';

  const demoAccounts = [
    { label: 'Member', email: 'member@bookbridge.org', pass: 'Member@123', icon: User },
    { label: 'Librarian', email: 'librarian@bookbridge.org', pass: 'Librarian@123', icon: UserCheck },
    { label: 'Admin', email: 'admin@bookbridge.org', pass: 'Admin@123', icon: Shield },
  ];

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-5xl items-center px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid w-full overflow-hidden rounded-3xl border border-beige-200 bg-white shadow-card-hover md:grid-cols-12"
      >
        <div className="bg-library-hero flex flex-col justify-between p-8 text-white md:col-span-5 md:p-10">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <BookOpen className="h-6 w-6 text-brass-400" />
            </div>
            <h1 className="mt-6 font-serif text-3xl font-bold">Welcome Back to BookBridge</h1>
            <p className="mt-3 text-sm leading-relaxed text-navy-200">
              Access your personal reading dashboard, active borrowings, book donations, and
              community swap offers.
            </p>
          </div>

          {showDemoLogins ? (
            <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-brass-400">
                Quick Demo Sign-In
              </p>
              <p className="mt-1 text-xs text-navy-200">
                One-click login to explore any role:
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.label}
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                      performLogin(acc.email, acc.pass);
                    }}
                    className="flex flex-col items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2 py-2.5 text-xs font-semibold text-white transition hover:bg-brass-500 hover:border-brass-500"
                  >
                    <acc.icon className="h-4 w-4" />
                    <span>{acc.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-4 text-xs leading-relaxed text-navy-200">
              <p className="font-bold uppercase tracking-wider text-brass-400">
                Protected Member Access
              </p>
              <p className="mt-1.5">
                Sign in with your registered email or verified Google account to borrow books,
                submit donations, and trade with readers.
              </p>
            </div>
          )}
        </div>

        <div className="p-8 md:col-span-7 md:p-10">
          <h2 className="font-serif text-2xl font-bold text-navy-900">Sign In</h2>
          <p className="mt-1 text-sm text-navy-500">
            Enter your BookBridge account credentials.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@bookbridge.org"
                className="input-field"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-navy-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-navy-700 hover:text-brass-600"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-beige-200" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-navy-400">
              Or sign in with Google
            </span>
            <div className="h-px flex-1 bg-beige-200" />
          </div>

          <GoogleSignInButton
            text="signin_with"
            onSuccessRedirect={(loggedUser) => {
              const from = location.state?.from?.pathname;
              if (from) navigate(from, { replace: true });
              else if (['admin', 'librarian'].includes(loggedUser.role)) navigate('/admin', { replace: true });
              else navigate('/dashboard', { replace: true });
            }}
          />

          <p className="mt-6 text-center text-sm text-navy-600">
            New to BookBridge?{' '}
            <Link to="/register" className="font-bold text-navy-900 underline decoration-brass-500 underline-offset-4">
              Create a free member account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
