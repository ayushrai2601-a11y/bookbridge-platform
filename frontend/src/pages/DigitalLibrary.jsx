import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react';
import api from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useNotifications } from '../context/NotificationContext';
import BookCard from '../components/BookCard';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DigitalLibrary() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useNotifications();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    setSearch(urlSearch);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    api
      .get('/books', {
        params: {
          search: debouncedSearch,
          category,
          availability,
          sort,
          page,
          limit: 9,
        },
      })
      .then(({ data }) => {
        setBooks(data.books || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [debouncedSearch, category, availability, sort, page, toast]);

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
    if (val) setSearchParams({ search: val });
    else setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="bg-library-hero relative overflow-hidden rounded-3xl border border-brass-500/30 p-6 text-white shadow-card-hover sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brass-400">
              Searchable Public Collection
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-white sm:text-4xl">
              Digital Book Library
            </h1>
            <p className="mt-1.5 text-sm text-beige-200">
              Showing {total} curated school, engineering, and literature title{total === 1 ? '' : 's'} ready to discover and borrow.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-brass-400/40 bg-navy-950/60 px-4 py-2 text-xs font-semibold text-beige-100 backdrop-blur-sm">
            <BookOpen className="h-4 w-4 text-brass-400" />
            <span>{total} Titles Available</span>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mt-6 grid gap-3 rounded-2xl border border-beige-200/90 bg-white/92 p-4 shadow-card backdrop-blur-md md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by title, author, or ISBN..."
            className="input-field pl-10"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="input-field"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setPage(1);
            }}
            className="input-field"
          >
            <option value="all">All Status</option>
            <option value="available">Available Only</option>
            <option value="borrowed">Checked Out</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="input-field pl-9"
            >
              <option value="newest">Newest</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Top Rated</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <LoadingSpinner label="Fetching books from catalog..." />
      ) : books.length === 0 ? (
        <div className="card-surface mt-8 py-16 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-navy-300" />
          <h3 className="mt-4 font-serif text-xl font-bold text-navy-900">No books matched</h3>
          <p className="mt-1 text-sm text-navy-500">
            Try clearing your search or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('all');
              setAvailability('all');
              setPage(1);
            }}
            className="btn-secondary mt-5"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book, idx) => (
              <BookCard key={book._id} book={book} index={idx} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
