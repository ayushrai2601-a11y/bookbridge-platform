const Donation = require('../models/Donation');
const Book = require('../models/Book');
const { createNotification } = require('../config/libraryHelpers');

exports.createDonation = async (req, res, next) => {
  try {
    const { title, author, isbn, category, publisher, publicationYear, condition, coverImage, description } =
      req.body;
    const resolvedCover = req.file ? `/uploads/${req.file.filename}` : coverImage || '';

    const donation = await Donation.create({
      donor: req.user._id,
      title: title.trim(),
      author: author.trim(),
      isbn: (isbn || '').trim(),
      category,
      publisher: (publisher || '').trim(),
      publicationYear: parseInt(publicationYear, 10) || new Date().getFullYear(),
      condition: condition || 'Good',
      coverImage: resolvedCover,
      description: description || '',
      status: 'pending',
    });

    const populated = await Donation.findById(donation._id)
      .populate('category', 'name slug color')
      .populate('donor', 'name email');

    res.status(201).json({
      message: 'Thank you! Your book donation has been submitted for librarian review.',
      donation: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyDonations = async (req, res, next) => {
  try {
    const donations = await Donation.find({ donor: req.user._id })
      .populate('category', 'name slug color')
      .populate('reviewedBy', 'name role')
      .populate('createdBook', 'title')
      .sort({ createdAt: -1 });
    res.json({ donations });
  } catch (err) {
    next(err);
  }
};

exports.getAllDonations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    const donations = await Donation.find(filter)
      .populate('donor', 'name email avatar')
      .populate('category', 'name slug color')
      .populate('reviewedBy', 'name role')
      .sort({ createdAt: -1 });
    res.json({ donations });
  } catch (err) {
    next(err);
  }
};

exports.reviewDonation = async (req, res, next) => {
  try {
    const { status, reviewNotes } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected.' });
    }

    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: 'Donation record not found.' });
    }
    if (donation.status !== 'pending') {
      return res.status(400).json({ message: 'This donation has already been reviewed.' });
    }

    let createdBookId = null;

    if (status === 'approved') {
      let existingBook = null;
      if (donation.isbn) {
        existingBook = await Book.findOne({ isbn: donation.isbn });
      }
      if (!existingBook) {
        existingBook = await Book.findOne({
          title: { $regex: `^${donation.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
          author: { $regex: `^${donation.author.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
        });
      }

      if (existingBook) {
        const nextTotal = (existingBook.totalCopies || 1) + 1;
        const nextAvail = (existingBook.availableCopies || 0) + 1;
        await Book.findByIdAndUpdate(
          existingBook._id,
          {
            $set: {
              totalCopies: nextTotal,
              availableCopies: nextAvail,
              availabilityStatus: 'available',
            },
          },
          { new: true }
        );
        createdBookId = existingBook._id;
      } else {
        const newBook = await Book.create({
          title: donation.title,
          author: donation.author,
          isbn: donation.isbn || '',
          category: donation.category,
          publisher: donation.publisher || 'Community Donation',
          publicationYear: donation.publicationYear || new Date().getFullYear(),
          description:
            donation.description || `Donated to BookBridge in ${donation.condition} condition.`,
          coverImage: donation.coverImage || '',
          totalCopies: 1,
          availableCopies: 1,
          availabilityStatus: 'available',
          addedBy: req.user._id,
        });
        createdBookId = newBook._id;
      }
    }

    const updated = await Donation.findByIdAndUpdate(
      donation._id,
      {
        $set: {
          status,
          reviewedBy: req.user._id,
          reviewNotes: reviewNotes || '',
          createdBook: createdBookId,
          reviewedAt: new Date().toISOString(),
        },
      },
      { new: true }
    )
      .populate('donor', 'name email')
      .populate('category', 'name slug color')
      .populate('reviewedBy', 'name role');

    await createNotification({
      user: donation.donor,
      type: status === 'approved' ? 'donation_approved' : 'donation_rejected',
      title: status === 'approved' ? 'Book Donation Approved!' : 'Book Donation Update',
      message:
        status === 'approved'
          ? `Your donated book "${donation.title}" has been approved and added to the BookBridge library catalog.`
          : `Your donation "${donation.title}" was declined.${reviewNotes ? ` Note: ${reviewNotes}` : ''}`,
      link: '/donations',
    });

    res.json({
      message: `Donation ${status} successfully.`,
      donation: updated,
    });
  } catch (err) {
    next(err);
  }
};
