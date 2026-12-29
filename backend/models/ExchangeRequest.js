const mongoose = require('mongoose');
const { createAdaptiveModel } = require('./createAdaptiveModel');

const exchangeRequestSchema = new mongoose.Schema(
  {
    recordType: {
      type: String,
      enum: ['listing', 'request'],
      required: true,
      default: 'listing',
    },
    // For listings
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    offeredBookTitle: { type: String, trim: true, default: '' },
    offeredBookAuthor: { type: String, trim: true, default: '' },
    offeredBookCategory: { type: String, trim: true, default: 'General' },
    offeredBookCondition: {
      type: String,
      enum: ['New', 'Like New', 'Good', 'Fair'],
      default: 'Good',
    },
    offeredBookCover: { type: String, default: '' },
    offeredBookDescription: { type: String, default: '' },
    wantedBookTitle: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: 'Community Hub' },

    // For swap requests targeting a listing
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'ExchangeRequest' },
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    requesterBookTitle: { type: String, trim: true, default: '' },
    requesterBookAuthor: { type: String, trim: true, default: '' },
    requesterBookCondition: {
      type: String,
      enum: ['New', 'Like New', 'Good', 'Fair'],
      default: 'Good',
    },
    requesterBookCover: { type: String, default: '' },
    message: { type: String, default: '' },

    status: {
      type: String,
      enum: ['available', 'exchanged', 'closed', 'pending', 'accepted', 'rejected', 'completed'],
      default: 'available',
    },
  },
  { timestamps: true }
);

module.exports = createAdaptiveModel('ExchangeRequest', exchangeRequestSchema, {
  collectionName: 'exchangerequests',
  defaults: {
    recordType: 'listing',
    offeredBookCategory: 'General',
    offeredBookCondition: 'Good',
    offeredBookCover: '',
    offeredBookDescription: '',
    wantedBookTitle: 'Open to offers',
    location: 'Community Hub',
    requesterBookCondition: 'Good',
    requesterBookCover: '',
    message: '',
    status: 'available',
  },
  refs: {
    owner: 'User',
    listing: 'ExchangeRequest',
    requester: 'User',
    recipient: 'User',
  },
});
