const Book = require('../models/Book');
const User = require('../models/User');
const Donation = require('../models/Donation');
const ExchangeRequest = require('../models/ExchangeRequest');
const BorrowRequest = require('../models/BorrowRequest');
const Return = require('../models/Return');
const Notification = require('../models/Notification');
const ContactMessage = require('../models/ContactMessage');
const { syncOverdueLoans } = require('../config/libraryHelpers');

exports.getPublicStats = async (_req, res, next) => {
  try {
    const [books, donationsCount, membersCount, exchangesCount] = await Promise.all([
      Book.find().populate('category', 'name slug color').sort({ createdAt: -1 }),
      Donation.countDocuments(),
      User.countDocuments({ isActive: true }),
      ExchangeRequest.countDocuments(),
    ]);

    const totalCopies = books.reduce((sum, b) => sum + (b.totalCopies || 1), 0);
    const featuredBooks = books.filter((b) => b.isFeatured).slice(0, 6);
    const recentBooks = books.slice(0, 6);
    const popularBooks = [...books].sort((a, b) => (b.borrowCount || 0) - (a.borrowCount || 0)).slice(0, 6);

    res.json({
      stats: {
        totalBooks: books.length,
        totalCopies,
        totalDonations: donationsCount,
        totalMembers: membersCount,
        totalExchanges: exchangesCount,
      },
      featuredBooks,
      recentBooks,
      popularBooks,
    });
  } catch (err) {
    next(err);
  }
};

exports.getUserDashboard = async (req, res, next) => {
  try {
    await syncOverdueLoans();
    const userId = req.user._id;

    const [borrows, donations, returns, listings, incomingExchanges, outgoingExchanges, notifications] =
      await Promise.all([
        BorrowRequest.find({ user: userId })
          .populate('book', 'title author coverImage isbn')
          .sort({ createdAt: -1 }),
        Donation.find({ donor: userId }).sort({ createdAt: -1 }),
        Return.find({ user: userId }).populate('book', 'title').sort({ createdAt: -1 }),
        ExchangeRequest.find({ recordType: 'listing', owner: userId }).sort({ createdAt: -1 }),
        ExchangeRequest.find({ recordType: 'request', recipient: userId }).sort({ createdAt: -1 }),
        ExchangeRequest.find({ recordType: 'request', requester: userId }).sort({ createdAt: -1 }),
        Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(8),
      ]);

    const currentlyBorrowed = borrows.filter((b) =>
      ['borrowed', 'overdue', 'return_requested'].includes(b.status)
    );
    const pendingReturns = borrows.filter((b) => b.status === 'return_requested');
    const overdueLoans = borrows.filter((b) => b.status === 'overdue');

    const upcomingDueDates = currentlyBorrowed
      .filter((b) => b.dueDate)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);

    // Recent activity feed
    const activities = [];
    for (const b of borrows.slice(0, 4)) {
      activities.push({
        id: `borrow-${b._id}`,
        type: 'borrow',
        title: `Requested "${b.book?.title || 'Book'}"`,
        status: b.status,
        date: b.updatedAt || b.createdAt,
      });
    }
    for (const d of donations.slice(0, 3)) {
      activities.push({
        id: `donation-${d._id}`,
        type: 'donation',
        title: `Donated "${d.title}"`,
        status: d.status,
        date: d.updatedAt || d.createdAt,
      });
    }
    for (const ex of outgoingExchanges.slice(0, 3)) {
      activities.push({
        id: `exchange-${ex._id}`,
        type: 'exchange',
        title: `Swap offer "${ex.requesterBookTitle}"`,
        status: ex.status,
        date: ex.updatedAt || ex.createdAt,
      });
    }
    activities.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json({
      summary: {
        totalBorrowed: borrows.filter((b) =>
          ['borrowed', 'overdue', 'return_requested', 'returned'].includes(b.status)
        ).length,
        currentlyBorrowed: currentlyBorrowed.length,
        pendingRequests: borrows.filter((b) => b.status === 'pending').length,
        pendingReturns: pendingReturns.length,
        overdueCount: overdueLoans.length,
        donationsCount: donations.length,
        returnsCount: returns.length,
        exchangeListingsCount: listings.length,
        exchangeRequestsCount: incomingExchanges.length + outgoingExchanges.length,
      },
      currentlyBorrowed,
      upcomingDueDates,
      overdueLoans,
      recentActivities: activities.slice(0, 8),
      notifications,
    });
  } catch (err) {
    next(err);
  }
};

exports.submitContact = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    const saved = await ContactMessage.create({
      name: String(name).trim(),
      email: String(email).trim(),
      subject: String(subject).trim(),
      message: String(message).trim(),
    });
    res.status(201).json({
      message: 'Thank you for reaching out! Our library coordination team will respond shortly.',
      contactMessage: saved,
    });
  } catch (err) {
    next(err);
  }
};
