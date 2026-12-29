const mongoose = require('mongoose');
const { createAdaptiveModel } = require('./createAdaptiveModel');

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: [
        'borrow_approved',
        'borrow_rejected',
        'donation_approved',
        'donation_rejected',
        'return_upcoming',
        'return_verified',
        'overdue',
        'exchange_request',
        'exchange_accepted',
        'exchange_rejected',
        'system',
      ],
      default: 'system',
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: '/notifications' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = createAdaptiveModel('Notification', notificationSchema, {
  collectionName: 'notifications',
  defaults: {
    type: 'system',
    link: '/notifications',
    isRead: false,
  },
  refs: {
    user: 'User',
  },
});
