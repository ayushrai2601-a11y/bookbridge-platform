const Return = require('../models/Return');
const BorrowRequest = require('../models/BorrowRequest');
const Book = require('../models/Book');
const { createNotification } = require('../config/libraryHelpers');

exports.requestReturn = async (req, res, next) => {
  try {
    const { borrowRequestId, conditionOnReturn = 'Good', notes = '' } = req.body;
    const borrow = await BorrowRequest.findById(borrowRequestId).populate('book', 'title');
    if (!borrow) {
      return res.status(404).json({ message: 'Borrowing record not found.' });
    }
    if (String(borrow.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only request returns for your own loans.' });
    }
    if (!['borrowed', 'overdue'].includes(borrow.status)) {
      return res.status(400).json({ message: 'This loan is not eligible for return.' });
    }

    const existing = await Return.findOne({
      borrowRequest: borrow._id,
      status: 'pending_verification',
    });
    if (existing) {
      return res.status(400).json({ message: 'A return verification is already pending for this book.' });
    }

    const now = new Date();
    const due = borrow.dueDate ? new Date(borrow.dueDate) : now;
    const diffMs = now.getTime() - due.getTime();
    const daysLate = diffMs > 0 ? Math.ceil(diffMs / 86400000) : 0;
    const isLate = daysLate > 0;

    const returnRecord = await Return.create({
      borrowRequest: borrow._id,
      user: req.user._id,
      book: borrow.book?._id || borrow.book,
      requestedAt: now.toISOString(),
      conditionOnReturn,
      isLate,
      daysLate,
      lateStatus: isLate ? 'late' : 'on_time',
      notes: String(notes || '').trim(),
      status: 'pending_verification',
    });

    await BorrowRequest.findByIdAndUpdate(
      borrow._id,
      { $set: { status: 'return_requested' } },
      { new: true }
    );

    const populated = await Return.findById(returnRecord._id)
      .populate('book', 'title author coverImage')
      .populate('borrowRequest');

    res.status(201).json({
      message: 'Return request submitted! A librarian will verify and close your loan.',
      returnRecord: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyReturns = async (req, res, next) => {
  try {
    const returns = await Return.find({ user: req.user._id })
      .populate('book', 'title author coverImage')
      .populate('borrowRequest', 'borrowDate dueDate returnDate')
      .populate('verifiedBy', 'name role')
      .sort({ createdAt: -1 });
    res.json({ returns });
  } catch (err) {
    next(err);
  }
};

exports.getAllReturns = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    const returns = await Return.find(filter)
      .populate('user', 'name email')
      .populate('book', 'title author isbn coverImage')
      .populate('borrowRequest', 'borrowDate dueDate')
      .populate('verifiedBy', 'name role')
      .sort({ createdAt: -1 });
    res.json({ returns });
  } catch (err) {
    next(err);
  }
};

exports.verifyReturn = async (req, res, next) => {
  try {
    const ret = await Return.findById(req.params.id);
    if (!ret) {
      return res.status(404).json({ message: 'Return record not found.' });
    }
    if (ret.status !== 'pending_verification') {
      return res.status(400).json({ message: 'This return has already been processed.' });
    }

    const now = new Date();
    const borrow = await BorrowRequest.findById(ret.borrowRequest);
    const due = borrow?.dueDate ? new Date(borrow.dueDate) : now;
    const diffMs = now.getTime() - due.getTime();
    const daysLate = diffMs > 0 ? Math.ceil(diffMs / 86400000) : 0;
    const isLate = daysLate > 0;

    const updatedReturn = await Return.findByIdAndUpdate(
      ret._id,
      {
        $set: {
          status: 'verified',
          verifiedAt: now.toISOString(),
          verifiedBy: req.user._id,
          conditionOnReturn: req.body.conditionOnReturn || ret.conditionOnReturn,
          notes: req.body.notes !== undefined ? req.body.notes : ret.notes,
          isLate,
          daysLate,
          lateStatus: isLate ? 'late' : 'on_time',
        },
      },
      { new: true }
    )
      .populate('user', 'name email')
      .populate('book', 'title author')
      .populate('verifiedBy', 'name role');

    if (borrow) {
      await BorrowRequest.findByIdAndUpdate(
        borrow._id,
        {
          $set: {
            status: 'returned',
            returnDate: now.toISOString(),
          },
        },
        { new: true }
      );
    }

    const book = await Book.findById(ret.book);
    if (book) {
      const nextAvail = Math.min(book.totalCopies || 1, (book.availableCopies || 0) + 1);
      await Book.findByIdAndUpdate(
        book._id,
        {
          $set: {
            availableCopies: nextAvail,
            availabilityStatus: nextAvail > 0 ? 'available' : 'borrowed',
          },
        },
        { new: true }
      );
    }

    await createNotification({
      user: ret.user,
      type: 'return_verified',
      title: 'Book Return Verified',
      message: `Your return of "${book?.title || 'the book'}" has been verified${
        isLate ? ` (${daysLate} day(s) late)` : ' on time'
      }. Thank you!`,
      link: '/borrowings',
    });

    res.json({ message: 'Book return verified and inventory updated.', returnRecord: updatedReturn });
  } catch (err) {
    next(err);
  }
};
