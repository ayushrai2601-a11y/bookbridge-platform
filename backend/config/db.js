const mongoose = require('mongoose');
const { setDemoMode, isDemoMode } = require('../models/createAdaptiveModel');
const demoStore = require('./demoStore');

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bookbridge';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    setDemoMode(false);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return { mode: 'mongodb' };
  } catch (err) {
    if (process.env.DEMO_MODE_FALLBACK === 'false') {
      console.error('MongoDB connection failed:', err.message);
      throw err;
    }
    setDemoMode(true);
    demoStore.ensureLoaded();
    console.warn(
      `MongoDB unavailable (${err.message}). Running BookBridge in Persistent Local Demo Mode (${demoStore.DEMO_DB_PATH}).`
    );
    return { mode: 'demo' };
  }
}

module.exports = {
  connectDB,
  isDemoMode,
};
