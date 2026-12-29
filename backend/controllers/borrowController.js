const BorrowRequest = require('../models/BorrowRequest');
const Book = require('../models/Book');
const { createNotification, syncOverdueLoans } = require('../config/libraryHelpers');

exports.createBorrowRequest = async (req, res, next) => {
  try {
    const { bookId, durationDays = 14, notes = '' } = req.body;
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    if ((book.availableCopies || 0) <= 0) {
      return res.status(400).json({ message: 'No copies of this book are currently available.' });
    }

    const existing = await BorrowRequest.findOne({
      user: req.user._id,
      book: bookId,
      status: { $in: ['pending', 'approved', 'borrowed', 'overdue', 'return_requested'] },
    });
    if (existing) {
      return res.status(400).json({
        message: 'You already have an active or pending borrowing request for this book.',
      });
    }

    const days = Math.min(60, Math.max(1, parseInt(durationDays, 10) || 14));
    const borrow = await BorrowRequest.create({
      user: req.user._id,
      book: bookId,
      requestDate: new Date().toISOString(),
      durationDays: days,
      status: 'pending',
      notes: String(notes || '').trim(),
    });

    const populated = await BorrowRequest.findById(borrow._id)
      .populate('book', 'title author coverImage isbn availableCopies')
      .populate('user', 'name email');

    res.status(201).json({
      message: 'Borrowing request submitted! A librarian will review it shortly.',
      borrowRequest: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyBorrows = async (req, res, next) => {
  try {
    await syncOverdueLoans();
    const borrows = await BorrowRequest.find({ user: req.user._id })
      .populate('book', 'title author coverImage isbn category availableCopies')
      .populate('approvedBy', 'name role')
      .sort({ createdAt: -1 });
    res.json({ borrowRequests: borrows });
  } catch (err) {
    next(err);
  }
};

exports.getAllBorrows = async (req, res, next) => {
  try {
    await syncOverdueLoans();
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    const borrows = await BorrowRequest.find(filter)
      .populate('user', 'name email phone role')
      .populate('book', 'title author isbn coverImage availableCopies totalCopies')
      .populate('approvedBy', 'name role')
      .sort({ createdAt: -1 });
    res.json({ borrowRequests: borrows });
  } catch (err) {
    next(err);
  }
};

exports.approveBorrow = async (req, res, next) => {
  try {
    const borrow = await BorrowRequest.findById(req.params.id);
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow request not found.' });
    }
    if (borrow.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be approved.' });
    }

    const book = await Book.findById(borrow.book);
    if (!book || (book.availableCopies || 0) <= 0) {
      return res.status(400).json({ message: 'No available copies left for this book.' });
    }

    const durationDays = Number(req.body.durationDays || borrow.durationDays || 14);
    const borrowDate = new Date();
    const dueDate = new Date(borrowDate.getTime() + durationDays * 86400000);

    const nextAvail = Math.max(0, (book.availableCopies || 1) - 1);
    await Book.findByIdAndUpdate(
      book._id,
      {
        $set: {
          availableCopies: nextAvail,
          availabilityStatus: nextAvail > 0 ? 'available' : 'borrowed',
          borrowCount: (book.borrowCount || 0) + 1,
        },
      },
      { new: true }
    );

    const updated = await BorrowRequest.findByIdAndUpdate(
      borrow._id,
      {
        $set: {
          status: 'borrowed',
          durationDays,
          borrowDate: borrowDate.toISOString(),
          dueDate: dueDate.toISOString(),
          approvedBy: req.user._id,
          notes: req.body.notes !== undefined ? req.body.notes : borrow.notes,
        },
      },
      { new: true }
    )
      .populate('user', 'name email')
      .populate('book', 'title author coverImage');

    await createNotification({
      user: borrow.user,
      type: 'borrow_approved',
      title: 'Borrow Request Approved',
      message: `Your request for "${book.title}" is approved! Due back on ${dueDate.toLocaleDateString()}.`,
      link: '/borrowings',
    });

    res.json({ message: 'Borrow request approved.', borrowRequest: updated });
  } catch (err) {
    next(err);
  }
};

exports.rejectBorrow = async (req, res, next) => {
  try {
    const borrow = await BorrowRequest.findById(req.params.id).populate('book', 'title');
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow request not found.' });
    }
    if (borrow.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be rejected.' });
    }

    const reason = req.body.notes || 'Unavailable at this time.';
    const updated = await BorrowRequest.findByIdAndUpdate(
      borrow._id,
      {
        $set: {
          status: 'rejected',
          approvedBy: req.user._id,
          notes: reason,
        },
      },
      { new: true }
    )
      .populate('user', 'name email')
      .populate('book', 'title author coverImage');

    await createNotification({
      user: borrow.user,
      type: 'borrow_rejected',
      title: 'Borrow Request Declined',
      message: `Your request for "${borrow.book?.title || 'a book'}" was declined. Reason: ${reason}`,
      link: '/borrowings',
    });

    res.json({ message: 'Borrow request rejected.', borrowRequest: updated });
  } catch (err) {
    next(err);
  }
};

exports.cancelBorrow = async (req, res, next) => {
  try {
    const borrow = await BorrowRequest.findById(req.params.id);
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow request not found.' });
    }
    if (String(borrow.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only cancel your own requests.' });
    }
    if (borrow.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be cancelled.' });
    }
    const updated = await BorrowRequest.findByIdAndUpdate(
      borrow._id,
      { $set: { status: 'cancelled' } },
      { new: true }
    );
    res.json({ message: 'Borrow request cancelled.', borrowRequest: updated });
  } catch (err) {
    next(err);
  }
};

exports.sendOverdueReminder = async (req, res, next) => {
  try {
    const borrow = await BorrowRequest.findById(req.params.id).populate('book', 'title');
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found.' });
    }
    await createNotification({
      user: borrow.user,
      type: 'overdue',
      title: 'Action Required: Overdue Book',
      message: `Reminder from the library desk: "${borrow.book?.title || 'your borrowed book'}" is overdue. Please initiate a return.`,
      link: '/borrowings',
    });
    res.json({ message: 'Overdue reminder notification sent to member.' });
  } catch (err) {
    next(err);
  }
};
