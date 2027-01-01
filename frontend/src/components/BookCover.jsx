import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { resolveMediaUrl } from '../services/api';

function FallbackCover({ title, author, className }) {
  return (
    <div
      className={`relative flex flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 p-4 text-center text-white ${className}`}
    >
      <div className="absolute inset-y-0 left-0 w-2 bg-brass-500/80" />
      <div className="mt-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
        <BookOpen className="h-4 w-4 text-beige-200" />
      </div>
      <div className="my-auto px-2">
        <p className="line-clamp-3 font-serif text-sm font-semibold leading-snug text-beige-100">
          {title}
        </p>
        {author && <p className="mt-1.5 line-clamp-1 text-[11px] text-navy-200">{author}</p>}
      </div>
      <span className="text-[10px] uppercase tracking-widest text-brass-400">BookBridge</span>
    </div>
  );
}

export default function BookCover({
  src,
  title = 'Untitled',
  author = '',
  className = 'h-56 w-full',
  fit = 'cover',
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const resolved = resolveMediaUrl(src);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [resolved]);

  if (!resolved || failed) {
    return <FallbackCover title={title} author={author} className={className} />;
  }

  const isContain = fit === 'contain';

  return (
    <div
      className={`relative overflow-hidden ${
        isContain ? 'bg-library-linen flex items-center justify-center p-3' : ''
      } ${className}`}
    >
      {!loaded && <FallbackCover title={title} author={author} className="h-full w-full" />}
      <img
        src={resolved}
        alt={title}
        onError={() => setFailed(true)}
        onLoad={(e) => {
          if (e.currentTarget.naturalWidth <= 2) {
            setFailed(true);
          } else {
            setLoaded(true);
          }
        }}
        className={`transition-opacity duration-300 ${
          isContain
            ? 'max-h-full max-w-full rounded-md object-contain shadow-md'
            : 'h-full w-full object-cover'
        } ${loaded ? 'opacity-100' : 'absolute inset-0 opacity-0'}`}
      />
    </div>
  );
}
