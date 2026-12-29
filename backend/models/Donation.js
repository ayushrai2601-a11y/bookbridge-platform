const mongoose = require('mongoose');
const { createAdaptiveModel } = require('./createAdaptiveModel');

const donationSchema = new mongoose.Schema(
  {
    donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, trim: true, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    publisher: { type: String, trim: true, default: '' },
    publicationYear: { type: Number, default: 2022 },
    condition: {
      type: String,
      enum: ['New', 'Like New', 'Good', 'Fair'],
      default: 'Good',
    },
    coverImage: { type: String, default: '' },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewNotes: { type: String, default: '' },
    createdBook: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = createAdaptiveModel('Donation', donationSchema, {
  collectionName: 'donations',
  defaults: {
    isbn: '',
    publisher: '',
    publicationYear: 2022,
    condition: 'Good',
    coverImage: '',
    description: '',
    status: 'pending',
    reviewNotes: '',
  },
  refs: {
    donor: 'User',
    category: 'Category',
    reviewedBy: 'User',
    createdBook: 'Book',
  },
});
