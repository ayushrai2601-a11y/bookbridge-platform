const mongoose = require('mongoose');
const { createAdaptiveModel } = require('./createAdaptiveModel');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    color: { type: String, default: '#0F2547' },
  },
  { timestamps: true }
);

module.exports = createAdaptiveModel('Category', categorySchema, {
  collectionName: 'categories',
  defaults: {
    description: '',
    color: '#0F2547',
  },
});
