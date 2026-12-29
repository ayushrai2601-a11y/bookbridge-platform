const Notification = require('../models/Notification');

exports.getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif || String(notif.user) !== String(req.user._id)) {
      return res.status(404).json({ message: 'Notification not found.' });
    }
    const updated = await Notification.findByIdAndUpdate(
      notif._id,
      { $set: { isRead: true } },
      { new: true }
    );
    res.json({ notification: updated });
  } catch (err) {
    next(err);
  }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { $set: { isRead: true } });
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif || String(notif.user) !== String(req.user._id)) {
      return res.status(404).json({ message: 'Notification not found.' });
    }
    await Notification.findByIdAndDelete(notif._id);
    res.json({ message: 'Notification deleted.' });
  } catch (err) {
    next(err);
  }
};
