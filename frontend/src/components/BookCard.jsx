import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, BookMarked, ArrowUpRight } from 'lucide-react';
import BookCover from './BookCover';
import StatusBadge from './StatusBadge';

export default function BookCard({ book, index = 0 }) {
  const isAvailable = (book.availableCopies || 0) > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.25) }}
      whileHover={{ y: -4 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-beige-200/90 bg-white/95 shadow-card backdrop-blur-md transition-shadow duration-300 hover:shadow-card-hover"
    >
      <Link to={`/library/${book._id}`} className="relative block overflow-hidden bg-beige-100">
        <BookCover
          src={book.coverImage}
          title={book.title}
          author={book.author}
          fit="contain"
          className="h-72 w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3">
          <StatusBadge status={isAvailable ? 'available' : 'borrowed'} />
        </div>
        {book.isFeatured && (
          <span className="absolute right-3 top-3 rounded-full bg-brass-500 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="truncate rounded-md bg-beige-100 px-2.5 py-1 text-[11px] font-semibold text-navy-700">
            {book.category?.name || 'General'}
          </span>
          <div className="flex items-center gap-1 text-xs font-semibold text-navy-800">
            <Star className="h-3.5 w-3.5 fill-brass-500 text-brass-500" />
            <span>{book.averageRating ? Number(book.averageRating).toFixed(1) : '4.5'}</span>
          </div>
        </div>

        <Link
          to={`/library/${book._id}`}
          className="line-clamp-2 font-serif text-lg font-bold leading-snug text-navy-900 transition-colors group-hover:text-navy-600"
        >
          {book.title}
        </Link>
        <p className="mt-1 text-sm font-medium text-navy-500">{book.author}</p>

        <div className="mt-auto flex items-center justify-between border-t border-beige-200 pt-4 text-xs text-navy-600">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <BookMarked className="h-3.5 w-3.5 text-navy-400" />
            {book.availableCopies} of {book.totalCopies} available
          </span>
          <Link
            to={`/library/${book._id}`}
            className="inline-flex items-center gap-1 font-semibold text-navy-900 transition hover:text-brass-600"
          >
            Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
