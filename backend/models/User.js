const mongoose = require('mongoose');
const { createAdaptiveModel } = require('./createAdaptiveModel');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: {
      type: String,
      required: function () {
        return this.authProvider !== 'google';
      },
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'librarian', 'member'],
      default: 'member',
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    googleId: { type: String, default: '' },
    emailVerified: { type: Boolean, default: false },
    avatar: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    bio: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

module.exports = createAdaptiveModel('User', userSchema, {
  collectionName: 'users',
  hiddenFields: ['password', 'resetPasswordToken', 'resetPasswordExpires'],
  defaults: {
    role: 'member',
    authProvider: 'local',
    googleId: '',
    emailVerified: false,
    avatar: '',
    phone: '',
    address: '',
    bio: '',
    isActive: true,
  },
});
