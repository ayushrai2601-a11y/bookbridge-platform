import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  BookOpen,
  Gift,
  Users,
  Repeat,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Library,
  ShieldCheck,
  Send,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import BookCard from '../components/BookCard';

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    }
  }, [location.hash]);

  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalCopies: 0,
    totalDonations: 0,
    totalMembers: 0,
    totalExchanges: 0,
  });
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [recentBooks, setRecentBooks] = useState([]);
  const [activeShowcase, setActiveShowcase] = useState('featured');
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sendingContact, setSendingContact] = useState(false);

  useEffect(() => {
    api
      .get('/stats/public')
      .then(({ data }) => {
        setStats(data.stats || {});
        setFeaturedBooks(data.featuredBooks || []);
        setRecentBooks(data.recentBooks || []);
      })
      .catch(() => {});
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate(`/library${searchQuery.trim() ? `?search=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSendingContact(true);
    try {
      const { data } = await api.post('/stats/contact', contactForm);
      toast.success(data.message);
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSendingContact(false);
    }
  };

  const displayedBooks = activeShowcase === 'featured' ? featuredBooks : recentBooks;

  const steps = [
    {
      num: '01',
      title: 'Donate & Share',
      desc: 'Give pre-loved textbooks, novels, and study guides a second life through librarian-verified donations.',
      icon: Gift,
    },
    {
      num: '02',
      title: 'Discover Catalog',
      desc: 'Search by title, author, ISBN, or genre with real-time copy availability and community ratings.',
      icon: Search,
    },
    {
      num: '03',
      title: 'Borrow & Return',
      desc: 'Submit borrowing requests online, track due dates, and complete seamless librarian-verified returns.',
      icon: BookOpen,
    },
    {
      num: '04',
      title: 'Exchange Directly',
      desc: 'List books on your shelf and swap peer-to-peer with nearby readers to keep knowledge circulating.',
      icon: Repeat,
    },
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-navy-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(200,155,60,0.18),_transparent_45%),radial-gradient(circle_at_bottom_left,_rgba(53,97,159,0.28),_transparent_50%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-brass-400/30 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-brass-400">
              <Sparkles className="h-3.5 w-3.5" />
              Community-Powered Digital Public Library
            </span>

            <h1 className="mt-6 font-serif text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Bridging Readers, Libraries &amp; Shared Knowledge.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-navy-200 sm:text-lg">
              BookBridge empowers students, schools, and neighborhoods to donate books, borrow
              curated titles digitally, and exchange reads directly—eliminating waste and making
              learning accessible to everyone.
            </p>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex flex-col gap-2.5 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by book title, author, or ISBN..."
                  className="w-full rounded-xl bg-transparent py-3 pl-11 pr-4 text-sm font-medium text-navy-900 placeholder:text-navy-400 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary whitespace-nowrap py-3">
                Explore Catalog
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <Link
                  to={['admin', 'librarian'].includes(user?.role) ? '/admin' : '/dashboard'}
                  className="btn-brass"
                >
                  Open My Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-brass">
                    Become a Member
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    Sign In
                  </Link>
                </>
              )}
              <Link
                to="/donations"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-beige-200 transition hover:text-white"
              >
                <Gift className="h-4 w-4 text-brass-400" />
                Donate a Book
              </Link>
            </div>
          </motion.div>

          {/* Editorial Stats & Visual Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-brass-400">
                    Live Library Pulse
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-bold text-white">
                    Community Circulation
                  </h2>
                </div>
                <Library className="h-7 w-7 text-brass-400" />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-navy-950/60 p-4">
                  <BookOpen className="h-5 w-5 text-brass-400" />
                  <p className="mt-3 text-2xl font-extrabold text-white">{stats.totalBooks || 12}+</p>
                  <p className="text-xs text-navy-200">Cataloged Titles</p>
                </div>
                <div className="rounded-2xl bg-navy-950/60 p-4">
                  <Gift className="h-5 w-5 text-brass-400" />
                  <p className="mt-3 text-2xl font-extrabold text-white">{stats.totalDonations || 2}+</p>
                  <p className="text-xs text-navy-200">Books Donated</p>
                </div>
                <div className="rounded-2xl bg-navy-950/60 p-4">
                  <Users className="h-5 w-5 text-brass-400" />
                  <p className="mt-3 text-2xl font-extrabold text-white">{stats.totalMembers || 4}+</p>
                  <p className="text-xs text-navy-200">Active Members</p>
                </div>
                <div className="rounded-2xl bg-navy-950/60 p-4">
                  <Repeat className="h-5 w-5 text-brass-400" />
                  <p className="mt-3 text-2xl font-extrabold text-white">{stats.totalExchanges || 3}+</p>
                  <p className="text-xs text-navy-200">Peer Exchanges</p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-beige-100">
                <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
                <span>Verified circulation desk approvals, due-date tracking &amp; smart alerts.</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured & Recently Added Books */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
              Curated Collection
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
              Discover Our Library Shelves
            </h2>
          </div>

          <div className="inline-flex rounded-xl border border-beige-300 bg-beige-100 p-1">
            <button
              type="button"
              onClick={() => setActiveShowcase('featured')}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                activeShowcase === 'featured'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-navy-700 hover:text-navy-900'
              }`}
            >
              Featured Picks
            </button>
            <button
              type="button"
              onClick={() => setActiveShowcase('recent')}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                activeShowcase === 'recent'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-navy-700 hover:text-navy-900'
              }`}
            >
              Recently Added
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedBooks.map((book, idx) => (
            <BookCard key={book._id} book={book} index={idx} />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link to="/library" className="btn-secondary">
            Browse Full Digital Library
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-beige-200 bg-beige-100/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
              Simple &amp; Transparent Workflow
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
              How BookBridge Works
            </h2>
            <p className="mt-3 text-sm text-navy-600 sm:text-base">
              Designed for neighborhood libraries, university campuses, and community book clubs.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="card-surface relative p-6"
              >
                <span className="font-serif text-3xl font-bold text-beige-400">{step.num}</span>
                <div className="mt-4 flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-brass-400">
                  <step.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-bold text-navy-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-600">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
              About BookBridge
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
              Making Educational Resources Accessible &amp; Sustainable
            </h2>
            <p className="mt-4 text-base leading-relaxed text-navy-600">
              Millions of valuable textbooks and literature volumes sit unused on shelves while
              students and lifelong learners struggle to afford new copies. BookBridge unifies public
              lending, community book drives, and peer-to-peer book swaps in one cohesive digital
              platform.
            </p>

            <div className="mt-6 space-y-3">
              {[
                'Zero-waste circular ecosystem for textbooks & literature',
                'Role-based workflows for Members, Librarians, and Administrators',
                'Automated overdue detection, return verification & instant alerts',
                'Peer-to-peer exchange marketplace with conflict-free offer handling',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <p className="text-sm font-medium text-navy-800">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-beige-200 bg-navy-900 p-8 text-white shadow-card-hover sm:p-10">
            <p className="text-xs font-bold uppercase tracking-widest text-brass-400">
              Our Impact Vision
            </p>
            <blockquote className="mt-4 font-serif text-2xl italic leading-relaxed text-beige-100">
              “A shared book multiplies its wisdom with every reader who turns its pages.”
            </blockquote>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-center">
              <div>
                <p className="text-2xl font-bold text-white">100%</p>
                <p className="mt-1 text-xs text-navy-200">Free Access</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-brass-400">{stats.totalCopies || 36}+</p>
                <p className="mt-1 text-xs text-navy-200">Copies Ready</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">24/7</p>
                <p className="mt-1 text-xs text-navy-200">Digital Catalog</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-beige-200 bg-beige-100/70 py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="card-surface p-8 sm:p-10">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
                Get In Touch
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-navy-900">
                Partner With BookBridge
              </h2>
              <p className="mt-2 text-sm text-navy-600">
                Have bulk school donations, library onboarding questions, or feedback? Send us a
                message.
              </p>
            </div>

            <form onSubmit={handleContactSubmit} className="mt-8 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Your name"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  placeholder="School book drive, library inquiry, or support"
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="Write your message here..."
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <button type="submit" disabled={sendingContact} className="btn-primary">
                  <Send className="h-4 w-4" />
                  {sendingContact ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
