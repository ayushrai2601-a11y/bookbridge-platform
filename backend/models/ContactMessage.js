const mongoose = require('mongoose');
const { createAdaptiveModel } = require('./createAdaptiveModel');

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['new', 'reviewed'], default: 'new' },
  },
  { timestamps: true }
);

module.exports = createAdaptiveModel('ContactMessage', contactMessageSchema, {
  collectionName: 'contactmessages',
  defaults: {
    status: 'new',
  },
});
