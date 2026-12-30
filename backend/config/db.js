const mongoose = require('mongoose');
const { setDemoMode, isDemoMode } = require('../models/createAdaptiveModel');
const demoStore = require('./demoStore');

function parseUriMeta(uri) {
  try {
    const parsed = new URL(uri);
    const cleanPath = (parsed.pathname || '').replace(/^\/+/, '').trim();
    const hasAuthSource = parsed.searchParams.has('authSource');
    return {
      dbName: cleanPath || process.env.MONGODB_DB_NAME || 'bookbridge',
      needsAdminAuthSource: !cleanPath && !hasAuthSource && Boolean(parsed.username),
    };
  } catch {
    return {
      dbName: process.env.MONGODB_DB_NAME || 'bookbridge',
      needsAdminAuthSource: false,
    };
  }
}

async function connectWithRetry(uri, options, attempts) {
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    try {
      await mongoose.connect(uri, options);
      return;
    } catch (err) {
      lastError = err;
      if (i < attempts) {
        console.warn(`MongoDB connect attempt ${i}/${attempts} failed (${err.message}). Retrying in 3s...`);
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  }
  throw lastError;
}

async function connectDB() {
  const configuredUri = (process.env.MONGODB_URI || process.env.MONGO_URL || '').trim();
  const uri = configuredUri || 'mongodb://127.0.0.1:27017/bookbridge';
  const hasRemoteOrCustomUri = Boolean(configuredUri);
  const { dbName, needsAdminAuthSource } = parseUriMeta(uri);

  const options = {
    serverSelectionTimeoutMS: hasRemoteOrCustomUri ? 12000 : 2500,
    dbName,
    family: 0,
    ...(needsAdminAuthSource ? { authSource: 'admin' } : {}),
  };

  try {
    await connectWithRetry(uri, options, hasRemoteOrCustomUri ? 3 : 1);
    setDemoMode(false);
    console.log(`MongoDB connected: ${mongoose.connection.host} (db: ${dbName})`);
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
