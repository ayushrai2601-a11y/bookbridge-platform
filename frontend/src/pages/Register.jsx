import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function Register() {
  const { register } = useAuth();
  const { toast } = useNotifications();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        address: form.address,
      });
      toast.success(`Welcome to BookBridge, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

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
            <h1 className="mt-6 font-serif text-3xl font-bold">Join the BookBridge Community</h1>
            <p className="mt-3 text-sm leading-relaxed text-navy-200">
              Create your free member pass to borrow library books, donate titles, rate reads, and
              exchange books with local readers.
            </p>
          </div>
          <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-4 text-xs text-beige-100">
            Free community membership includes unlimited catalog browsing, borrowing requests, and
            peer-to-peer swap listings.
          </div>
        </div>

        <div className="p-8 md:col-span-7 md:p-10">
          <h2 className="font-serif text-2xl font-bold text-navy-900">Create Member Account</h2>
          <p className="mt-1 text-sm text-navy-500">Fill in your details to get started.</p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Doe"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jane@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min. 6 characters"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Phone (Optional)
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Neighborhood / Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Campus / Neighborhood"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Creating Account...' : 'Create Free Account'}
              </button>
            </div>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-beige-200" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-navy-400">
              Or continue with Google
            </span>
            <div className="h-px flex-1 bg-beige-200" />
          </div>

          <GoogleSignInButton text="signup_with" />

          <p className="mt-6 text-center text-sm text-navy-600">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-navy-900 underline decoration-brass-500 underline-offset-4">
              Sign in here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
