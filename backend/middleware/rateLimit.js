const buckets = new Map();

function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 30 } = {}) {
  return (req, res, next) => {
    if (process.env.NODE_ENV === 'test') return next();
    const key = `${req.ip || req.headers['x-forwarded-for'] || 'local'}:${req.path}`;
    const now = Date.now();
    const entry = buckets.get(key);

    if (!entry || now - entry.start > windowMs) {
      buckets.set(key, { start: now, count: 1 });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({
        message: 'Too many requests. Please wait a few minutes and try again.',
      });
    }
    return next();
  };
}

module.exports = { createRateLimiter };
