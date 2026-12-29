const mongoose = require('mongoose');
const { createAdaptiveModel } = require('./createAdaptiveModel');

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, trim: true, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    publisher: { type: String, trim: true, default: 'Independent Press' },
    publicationYear: { type: Number, default: 2020 },
    description: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    totalCopies: { type: Number, default: 1, min: 1 },
    availableCopies: { type: Number, default: 1, min: 0 },
    availabilityStatus: {
      type: String,
      enum: ['available', 'borrowed', 'unavailable'],
      default: 'available',
    },
    borrowCount: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    reviews: [reviewSchema],
    isFeatured: { type: Boolean, default: false },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = createAdaptiveModel('Book', bookSchema, {
  collectionName: 'books',
  defaults: {
    isbn: '',
    publisher: 'Independent Press',
    publicationYear: 2020,
    description: '',
    coverImage: '',
    totalCopies: 1,
    availableCopies: 1,
    availabilityStatus: 'available',
    borrowCount: 0,
    averageRating: 0,
    reviewCount: 0,
    reviews: [],
    isFeatured: false,
  },
  refs: {
    category: 'Category',
    addedBy: 'User',
    'reviews.user': 'User',
  },
});
