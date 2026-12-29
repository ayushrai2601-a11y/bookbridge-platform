const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DEMO_DB_PATH = path.join(DATA_DIR, 'demo-db.json');

const COLLECTIONS = [
  'users',
  'categories',
  'books',
  'donations',
  'borrowrequests',
  'returns',
  'exchangerequests',
  'notifications',
  'contactmessages',
];

let store = null;

function generateObjectId() {
  return crypto.randomBytes(12).toString('hex');
}

function ensureLoaded() {
  if (store) return store;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DEMO_DB_PATH)) {
    try {
      const raw = fs.readFileSync(DEMO_DB_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      store = {};
      for (const col of COLLECTIONS) {
        store[col] = Array.isArray(parsed[col]) ? parsed[col] : [];
      }
      return store;
    } catch {
      // Fallback to clean store if corrupted
    }
  }
  store = {};
  for (const col of COLLECTIONS) {
    store[col] = [];
  }
  persist();
  return store;
}

function persist() {
  if (!store) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DEMO_DB_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function getCollection(name) {
  const s = ensureLoaded();
  const key = name.toLowerCase();
  if (!s[key]) s[key] = [];
  return s[key];
}

function resetStore() {
  store = {};
  for (const col of COLLECTIONS) {
    store[col] = [];
  }
  persist();
}

module.exports = {
  generateObjectId,
  ensureLoaded,
  persist,
  getCollection,
  resetStore,
  DEMO_DB_PATH,
};
