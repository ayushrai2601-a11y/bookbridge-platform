const mongoose = require('mongoose');
const { createAdaptiveModel } = require('./createAdaptiveModel');

const returnSchema = new mongoose.Schema(
  {
    borrowRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'BorrowRequest', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    requestedAt: { type: Date, default: Date.now },
    verifiedAt: { type: Date },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    conditionOnReturn: {
      type: String,
      enum: ['New', 'Like New', 'Good', 'Fair', 'Damaged'],
      default: 'Good',
    },
    isLate: { type: Boolean, default: false },
    daysLate: { type: Number, default: 0 },
    lateStatus: {
      type: String,
      enum: ['on_time', 'late'],
      default: 'on_time',
    },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending_verification', 'verified', 'rejected'],
      default: 'pending_verification',
    },
  },
  { timestamps: true }
);

module.exports = createAdaptiveModel('Return', returnSchema, {
  collectionName: 'returns',
  defaults: {
    requestedAt: () => new Date().toISOString(),
    conditionOnReturn: 'Good',
    isLate: false,
    daysLate: 0,
    lateStatus: 'on_time',
    notes: '',
    status: 'pending_verification',
  },
  refs: {
    borrowRequest: 'BorrowRequest',
    user: 'User',
    book: 'Book',
    verifiedBy: 'User',
  },
});
