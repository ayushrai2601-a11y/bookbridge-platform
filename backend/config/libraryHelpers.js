const Notification = require('../models/Notification');
const BorrowRequest = require('../models/BorrowRequest');

async function createNotification({ user, type = 'system', title, message, link = '/notifications' }) {
  if (!user) return null;
  try {
    return await Notification.create({
      user,
      type,
      title,
      message,
      link,
      isRead: false,
    });
  } catch (err) {
    console.error('Notification error:', err.message);
    return null;
  }
}

async function syncOverdueLoans() {
  try {
    const now = new Date();
    const soonThreshold = new Date(now.getTime() + 48 * 3600000);
    const activeBorrows = await BorrowRequest.find({ status: 'borrowed' }).populate('book', 'title');
    for (const loan of activeBorrows) {
      if (!loan.dueDate) continue;
      const due = new Date(loan.dueDate);
      const bookTitle = loan.book?.title || 'a borrowed book';
      if (due < now) {
        await BorrowRequest.findByIdAndUpdate(loan._id, { $set: { status: 'overdue' } }, { new: true });
        await createNotification({
          user: loan.user,
          type: 'overdue',
          title: 'Overdue Book Alert',
          message: `"${bookTitle}" has passed its due date. Please submit a return request right away.`,
          link: '/borrowings',
        });
      } else if (due <= soonThreshold) {
        const existingSoon = await Notification.findOne({
          user: loan.user,
          type: 'return_upcoming',
          message: { $regex: bookTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') },
        });
        if (!existingSoon) {
          await createNotification({
            user: loan.user,
            type: 'return_upcoming',
            title: 'Upcoming Return Date',
            message: `Friendly reminder: "${bookTitle}" is due back on ${due.toLocaleDateString()}.`,
            link: '/borrowings',
          });
        }
      }
    }
  } catch (err) {
    console.error('Overdue sync error:', err.message);
  }
}

module.exports = {
  createNotification,
  syncOverdueLoans,
};
