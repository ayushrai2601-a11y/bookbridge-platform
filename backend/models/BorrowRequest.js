const mongoose = require('mongoose');
const { createAdaptiveModel } = require('./createAdaptiveModel');

const borrowRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    requestDate: { type: Date, default: Date.now },
    durationDays: { type: Number, default: 14, min: 1, max: 60 },
    borrowDate: { type: Date },
    dueDate: { type: Date },
    returnDate: { type: Date },
    status: {
      type: String,
      enum: [
        'pending',
        'approved',
        'borrowed',
        'return_requested',
        'returned',
        'overdue',
        'rejected',
        'cancelled',
      ],
      default: 'pending',
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = createAdaptiveModel('BorrowRequest', borrowRequestSchema, {
  collectionName: 'borrowrequests',
  defaults: {
    requestDate: () => new Date().toISOString(),
    durationDays: 14,
    status: 'pending',
    notes: '',
  },
  refs: {
    user: 'User',
    book: 'Book',
    approvedBy: 'User',
  },
});
