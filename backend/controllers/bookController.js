const Book = require('../models/Book');
const BorrowRequest = require('../models/BorrowRequest');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.getBooks = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      availability = '',
      featured = '',
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};
    if (search.trim()) {
      const regex = { $regex: escapeRegex(search.trim()), $options: 'i' };
      filter.$or = [{ title: regex }, { author: regex }, { isbn: regex }];
    }
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (availability === 'available') {
      filter.availableCopies = { $gt: 0 };
    } else if (availability === 'borrowed') {
      filter.availableCopies = 0;
    }
    if (featured === 'true') {
      filter.isFeatured = true;
    }

    let sortSpec = { createdAt: -1 };
    if (sort === 'popular') sortSpec = { borrowCount: -1, averageRating: -1 };
    else if (sort === 'rating') sortSpec = { averageRating: -1, borrowCount: -1 };
    else if (sort === 'title') sortSpec = { title: 1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      Book.find(filter).populate('category', 'name slug color').sort(sortSpec).skip(skip).limit(limitNum),
      Book.countDocuments(filter),
    ]);

    res.json({
      books,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (err) {
    next(err);
  }
};

exports.getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('category', 'name slug color')
      .populate('reviews.user', 'name avatar role');
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    res.json({ book });
  } catch (err) {
    next(err);
  }
};

exports.createBook = async (req, res, next) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      publisher,
      publicationYear,
      description,
      coverImage,
      totalCopies,
      isFeatured,
    } = req.body;

    const copies = Math.max(1, parseInt(totalCopies, 10) || 1);
    const resolvedCover = req.file ? `/uploads/${req.file.filename}` : coverImage || '';

    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      isbn: (isbn || '').trim(),
      category,
      publisher: (publisher || 'Independent Press').trim(),
      publicationYear: parseInt(publicationYear, 10) || new Date().getFullYear(),
      description: description || '',
      coverImage: resolvedCover,
      totalCopies: copies,
      availableCopies: copies,
      availabilityStatus: 'available',
      isFeatured: isFeatured === true || isFeatured === 'true',
      addedBy: req.user._id,
    });

    const populated = await Book.findById(book._id).populate('category', 'name slug color');
    res.status(201).json({ message: 'Book added to catalog.', book: populated });
  } catch (err) {
    next(err);
  }
};

exports.updateBook = async (req, res, next) => {
  try {
    const existing = await Book.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    const updates = {};
    const fields = ['title', 'author', 'isbn', 'category', 'publisher', 'description'];
    for (const f of fields) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }
    if (req.body.publicationYear !== undefined) {
      updates.publicationYear = parseInt(req.body.publicationYear, 10) || existing.publicationYear;
    }
    if (req.body.isFeatured !== undefined) {
      updates.isFeatured = req.body.isFeatured === true || req.body.isFeatured === 'true';
    }
    if (req.file) {
      updates.coverImage = `/uploads/${req.file.filename}`;
    } else if (req.body.coverImage !== undefined) {
      updates.coverImage = req.body.coverImage;
    }

    if (req.body.totalCopies !== undefined) {
      const nextTotal = Math.max(1, parseInt(req.body.totalCopies, 10) || 1);
      const checkedOut = Math.max(0, existing.totalCopies - existing.availableCopies);
      const nextAvail = Math.max(0, nextTotal - checkedOut);
      updates.totalCopies = nextTotal;
      updates.availableCopies = nextAvail;
      updates.availabilityStatus = nextAvail > 0 ? 'available' : 'borrowed';
    }

    const updated = await Book.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true }).populate(
      'category',
      'name slug color'
    );
    res.json({ message: 'Book updated.', book: updated });
  } catch (err) {
    next(err);
  }
};

exports.deleteBook = async (req, res, next) => {
  try {
    const activeLoans = await BorrowRequest.countDocuments({
      book: req.params.id,
      status: { $in: ['borrowed', 'overdue', 'return_requested'] },
    });
    if (activeLoans > 0) {
      return res.status(400).json({
        message: 'Cannot delete a book with active borrowed copies.',
      });
    }
    const deleted = await Book.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    res.json({ message: 'Book removed from catalog.' });
  } catch (err) {
    next(err);
  }
};

exports.addReview = async (req, res, next) => {
  try {
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || '').trim();
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    const reviews = Array.isArray(book.reviews)
      ? book.reviews.map((r) => (typeof r.toObject === 'function' ? r.toObject() : { ...r }))
      : [];
    const existingIdx = reviews.findIndex((r) => String(r.user) === String(req.user._id));
    const reviewEntry = {
      user: req.user._id,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      reviews[existingIdx] = { ...reviews[existingIdx], ...reviewEntry };
    } else {
      reviews.unshift(reviewEntry);
    }

    const avg =
      reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / Math.max(1, reviews.length);

    await Book.findByIdAndUpdate(
      book._id,
      {
        $set: {
          reviews,
          reviewCount: reviews.length,
          averageRating: Math.round(avg * 10) / 10,
        },
      },
      { new: true }
    );

    const populated = await Book.findById(book._id)
      .populate('category', 'name slug color')
      .populate('reviews.user', 'name avatar role');

    res.json({ message: 'Review saved.', book: populated });
  } catch (err) {
    next(err);
  }
};

exports.getRecommendations = async (req, res, next) => {
  try {
    let preferredCategories = [];
    let borrowedIds = [];

    if (req.user) {
      const borrows = await BorrowRequest.find({ user: req.user._id }).populate('book', 'category');
      borrowedIds = borrows
        .map((b) => b.book?._id || b.book)
        .filter(Boolean)
        .map(String);
      preferredCategories = [
        ...new Set(
          borrows
            .map((b) => (b.book?.category ? String(b.book.category) : ''))
            .filter(Boolean)
        ),
      ];
    }

    let recommendations = [];
    if (preferredCategories.length > 0) {
      recommendations = await Book.find({
        category: { $in: preferredCategories },
        _id: { $nin: borrowedIds },
        availableCopies: { $gt: 0 },
      })
        .populate('category', 'name slug color')
        .sort({ averageRating: -1, borrowCount: -1 })
        .limit(4);
    }

    if (recommendations.length < 4) {
      const exclude = [...borrowedIds, ...recommendations.map((r) => String(r._id))];
      const fallback = await Book.find({ _id: { $nin: exclude } })
        .populate('category', 'name slug color')
        .sort({ borrowCount: -1, averageRating: -1 })
        .limit(4 - recommendations.length);
      recommendations = [...recommendations, ...fallback];
    }

    res.json({ books: recommendations });
  } catch (err) {
    next(err);
  }
};
