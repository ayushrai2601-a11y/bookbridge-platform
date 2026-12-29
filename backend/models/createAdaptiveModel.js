const mongoose = require('mongoose');
const demoStore = require('../config/demoStore');

let demoModeActive = false;
const modelRegistry = {};

function setDemoMode(flag) {
  demoModeActive = Boolean(flag);
}

function isDemoMode() {
  return demoModeActive;
}

function cloneDeep(val) {
  return val === undefined ? undefined : JSON.parse(JSON.stringify(val));
}

function getByPath(obj, pathStr) {
  if (!obj || !pathStr) return undefined;
  return pathStr.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}

function setByPath(obj, pathStr, value) {
  const parts = pathStr.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') {
      cur[parts[i]] = {};
    }
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

function normalizeId(v) {
  if (v && typeof v === 'object' && v._id) return String(v._id);
  return v == null ? v : String(v);
}

function matchesCondition(docValue, cond) {
  if (cond instanceof RegExp) {
    return typeof docValue === 'string' && cond.test(docValue);
  }
  if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
    const ops = Object.keys(cond);
    const isOperatorObj = ops.some((k) => k.startsWith('$'));
    if (isOperatorObj) {
      for (const op of ops) {
        const target = cond[op];
        if (op === '$regex') {
          const flags = cond.$options || '';
          const re = target instanceof RegExp ? target : new RegExp(target, flags);
          if (typeof docValue !== 'string' || !re.test(docValue)) return false;
        } else if (op === '$options') {
          continue;
        } else if (op === '$in') {
          const list = Array.isArray(target) ? target.map(normalizeId) : [];
          if (Array.isArray(docValue)) {
            if (!docValue.some((item) => list.includes(normalizeId(item)))) return false;
          } else if (!list.includes(normalizeId(docValue))) {
            return false;
          }
        } else if (op === '$nin') {
          const list = Array.isArray(target) ? target.map(normalizeId) : [];
          if (list.includes(normalizeId(docValue))) return false;
        } else if (op === '$ne') {
          if (normalizeId(docValue) === normalizeId(target)) return false;
        } else if (op === '$gt' || op === '$gte' || op === '$lt' || op === '$lte') {
          if (docValue == null) return false;
          let cmpVal;
          if (typeof target === 'number' || typeof docValue === 'number') {
            const na = Number(docValue);
            const nb = Number(target);
            if (Number.isNaN(na) || Number.isNaN(nb)) return false;
            cmpVal = na - nb;
          } else {
            const da = new Date(docValue).getTime();
            const db = new Date(target).getTime();
            if (Number.isNaN(da) || Number.isNaN(db)) return false;
            cmpVal = da - db;
          }
          if (op === '$gt' && !(cmpVal > 0)) return false;
          if (op === '$gte' && !(cmpVal >= 0)) return false;
          if (op === '$lt' && !(cmpVal < 0)) return false;
          if (op === '$lte' && !(cmpVal <= 0)) return false;
        } else if (op === '$exists') {
          const exists = docValue !== undefined && docValue !== null;
          if (Boolean(target) !== exists) return false;
        }
      }
      return true;
    }
  }
  if (Array.isArray(docValue)) {
    return docValue.some((item) => normalizeId(item) === normalizeId(cond));
  }
  return normalizeId(docValue) === normalizeId(cond);
}

function matchesFilter(doc, filter = {}) {
  if (!filter || Object.keys(filter).length === 0) return true;
  for (const [key, value] of Object.entries(filter)) {
    if (value === undefined) continue;
    if (key === '$or') {
      if (!Array.isArray(value) || !value.some((sub) => matchesFilter(doc, sub))) return false;
    } else if (key === '$and') {
      if (!Array.isArray(value) || !value.every((sub) => matchesFilter(doc, sub))) return false;
    } else {
      const docVal = getByPath(doc, key);
      if (!matchesCondition(docVal, value)) return false;
    }
  }
  return true;
}

function applySelect(doc, selectStr, hiddenFields = []) {
  if (!doc || typeof doc !== 'object') return doc;
  const copy = cloneDeep(doc);
  if (!selectStr) {
    for (const f of hiddenFields) {
      delete copy[f];
    }
    return copy;
  }
  const tokens = selectStr.trim().split(/\s+/);
  const inclusions = tokens.filter((t) => !t.startsWith('-') && !t.startsWith('+'));
  const exclusions = tokens.filter((t) => t.startsWith('-')).map((t) => t.slice(1));
  const plusFields = tokens.filter((t) => t.startsWith('+')).map((t) => t.slice(1));

  if (inclusions.length > 0) {
    const out = { _id: copy._id };
    for (const f of inclusions) {
      if (copy[f] !== undefined) out[f] = copy[f];
    }
    return out;
  }
  for (const f of hiddenFields) {
    if (!plusFields.includes(f)) delete copy[f];
  }
  for (const f of exclusions) {
    delete copy[f];
  }
  return copy;
}

function resolvePopulation(doc, popSpec, schemaRefs) {
  if (!doc || !popSpec) return doc;
  const specs = Array.isArray(popSpec) ? popSpec : [popSpec];
  for (const item of specs) {
    const spec = typeof item === 'string' ? { path: item } : item;
    const { path: fieldPath, select } = spec;
    const refModelName = spec.model || schemaRefs[fieldPath];
    const refEntry = modelRegistry[refModelName];
    if (!refEntry) continue;

    if (fieldPath.includes('.')) {
      const [arrField, subField] = fieldPath.split('.');
      const arr = doc[arrField];
      if (Array.isArray(arr)) {
        for (const el of arr) {
          const refId = el && el[subField];
          if (refId) {
            const found = demoStore.getCollection(refEntry.collectionName).find((d) => String(d._id) === normalizeId(refId));
            if (found) {
              el[subField] = applySelect(found, select, refEntry.hiddenFields);
            }
          }
        }
      }
      continue;
    }

    const rawVal = doc[fieldPath];
    if (!rawVal) continue;
    const targetCol = demoStore.getCollection(refEntry.collectionName);
    if (Array.isArray(rawVal)) {
      doc[fieldPath] = rawVal.map((idVal) => {
        const found = targetCol.find((d) => String(d._id) === normalizeId(idVal));
        return found ? applySelect(found, select, refEntry.hiddenFields) : idVal;
      });
    } else {
      const found = targetCol.find((d) => String(d._id) === normalizeId(rawVal));
      if (found) {
        doc[fieldPath] = applySelect(found, select, refEntry.hiddenFields);
      }
    }
  }
  return doc;
}

function applyDefaults(data, defaults = {}) {
  const out = cloneDeep(data) || {};
  for (const [k, v] of Object.entries(defaults)) {
    if (out[k] === undefined) {
      out[k] = typeof v === 'function' ? v() : cloneDeep(v);
    }
  }
  return out;
}

function applyUpdateOperators(target, update = {}) {
  const hasOps = Object.keys(update).some((k) => k.startsWith('$'));
  if (!hasOps) {
    Object.assign(target, cloneDeep(update));
    return;
  }
  if (update.$set) {
    for (const [k, v] of Object.entries(update.$set)) {
      setByPath(target, k, cloneDeep(v));
    }
  }
  if (update.$inc) {
    for (const [k, v] of Object.entries(update.$inc)) {
      const current = Number(getByPath(target, k) || 0);
      setByPath(target, k, current + Number(v));
    }
  }
  if (update.$push) {
    for (const [k, v] of Object.entries(update.$push)) {
      const arr = getByPath(target, k);
      if (Array.isArray(arr)) arr.push(cloneDeep(v));
      else setByPath(target, k, [cloneDeep(v)]);
    }
  }
  if (update.$unset) {
    for (const k of Object.keys(update.$unset)) {
      delete target[k];
    }
  }
}

function createAdaptiveModel(modelName, schema, options = {}) {
  const mongooseModel = mongoose.models[modelName] || mongoose.model(modelName, schema);
  const collectionName = options.collectionName || mongooseModel.collection.collectionName;
  const hiddenFields = options.hiddenFields || [];
  const defaults = options.defaults || {};
  const schemaRefs = options.refs || {};

  modelRegistry[modelName] = { collectionName, hiddenFields, schemaRefs };

  function wrapDocument(rawDoc, selectStr) {
    if (!rawDoc) return null;
    const view = applySelect(rawDoc, selectStr, hiddenFields);
    const doc = Object.assign({}, view);

    Object.defineProperty(doc, 'save', {
      enumerable: false,
      value: async function () {
        const col = demoStore.getCollection(collectionName);
        const idx = col.findIndex((d) => String(d._id) === String(this._id));
        const now = new Date().toISOString();
        const toSave = cloneDeep(this);
        // Preserve hidden fields if omitted from view
        if (idx >= 0) {
          for (const hf of hiddenFields) {
            if (toSave[hf] === undefined && col[idx][hf] !== undefined) {
              toSave[hf] = col[idx][hf];
            }
          }
          // Restore unpopulated IDs if populated objects were kept
          for (const refPath of Object.keys(schemaRefs)) {
            if (!refPath.includes('.') && toSave[refPath] && typeof toSave[refPath] === 'object' && toSave[refPath]._id) {
              toSave[refPath] = toSave[refPath]._id;
            }
          }
          toSave.updatedAt = now;
          col[idx] = toSave;
        } else {
          if (!toSave._id) toSave._id = demoStore.generateObjectId();
          if (!toSave.createdAt) toSave.createdAt = now;
          toSave.updatedAt = now;
          col.push(toSave);
        }
        demoStore.persist();
        return this;
      },
    });

    Object.defineProperty(doc, 'toObject', {
      enumerable: false,
      value: function () {
        return cloneDeep(this);
      },
    });

    return doc;
  }

  class DemoQuery {
    constructor(mode, filterOrId) {
      this.mode = mode; // 'many' | 'one' | 'byId'
      this.filterOrId = filterOrId;
      this.populates = [];
      this.sortSpec = null;
      this.skipNum = 0;
      this.limitNum = null;
      this.selectStr = null;
      this.isLean = false;
    }

    populate(pathOrSpec, select) {
      if (Array.isArray(pathOrSpec)) {
        this.populates.push(...pathOrSpec);
      } else if (typeof pathOrSpec === 'string') {
        this.populates.push({ path: pathOrSpec, select });
      } else if (pathOrSpec) {
        this.populates.push(pathOrSpec);
      }
      return this;
    }

    sort(spec) {
      this.sortSpec = spec;
      return this;
    }

    skip(n) {
      this.skipNum = Number(n) || 0;
      return this;
    }

    limit(n) {
      this.limitNum = Number(n);
      return this;
    }

    select(str) {
      this.selectStr = str;
      return this;
    }

    lean() {
      this.isLean = true;
      return this;
    }

    async exec() {
      const col = demoStore.getCollection(collectionName);
      if (this.mode === 'byId') {
        const found = col.find((d) => String(d._id) === String(this.filterOrId));
        if (!found) return null;
        const wrapped = wrapDocument(found, this.selectStr);
        for (const p of this.populates) resolvePopulation(wrapped, p, schemaRefs);
        return this.isLean ? cloneDeep(wrapped) : wrapped;
      }
      if (this.mode === 'one') {
        const found = col.find((d) => matchesFilter(d, this.filterOrId));
        if (!found) return null;
        const wrapped = wrapDocument(found, this.selectStr);
        for (const p of this.populates) resolvePopulation(wrapped, p, schemaRefs);
        return this.isLean ? cloneDeep(wrapped) : wrapped;
      }

      let results = col.filter((d) => matchesFilter(d, this.filterOrId));
      if (this.sortSpec) {
        const entries =
          typeof this.sortSpec === 'string'
            ? this.sortSpec
                .trim()
                .split(/\s+/)
                .map((s) => (s.startsWith('-') ? [s.slice(1), -1] : [s, 1]))
            : Object.entries(this.sortSpec);
        results.sort((a, b) => {
          for (const [field, dir] of entries) {
            const va = getByPath(a, field);
            const vb = getByPath(b, field);
            if (va === vb) continue;
            if (va == null) return 1;
            if (vb == null) return -1;
            if (typeof va === 'string' && typeof vb === 'string') {
              const cmp = va.localeCompare(vb);
              if (cmp !== 0) return cmp * (dir < 0 ? -1 : 1);
            } else {
              const cmp = va > vb ? 1 : -1;
              return cmp * (dir < 0 ? -1 : 1);
            }
          }
          return 0;
        });
      }
      if (this.skipNum > 0) results = results.slice(this.skipNum);
      if (this.limitNum !== null && !Number.isNaN(this.limitNum)) {
        results = results.slice(0, this.limitNum);
      }

      return results.map((item) => {
        const wrapped = wrapDocument(item, this.selectStr);
        for (const p of this.populates) resolvePopulation(wrapped, p, schemaRefs);
        return this.isLean ? cloneDeep(wrapped) : wrapped;
      });
    }

    then(resolve, reject) {
      return this.exec().then(resolve, reject);
    }
  }

  return {
    modelName,
    mongooseModel,

    find(filter = {}) {
      if (!demoModeActive) return mongooseModel.find(filter);
      return new DemoQuery('many', filter);
    },

    findOne(filter = {}) {
      if (!demoModeActive) return mongooseModel.findOne(filter);
      return new DemoQuery('one', filter);
    },

    findById(id) {
      if (!demoModeActive) return mongooseModel.findById(id);
      return new DemoQuery('byId', id);
    },

    async create(data) {
      if (!demoModeActive) return mongooseModel.create(data);
      const col = demoStore.getCollection(collectionName);
      const items = Array.isArray(data) ? data : [data];
      const created = items.map((item) => {
        const now = new Date().toISOString();
        const doc = applyDefaults(item, defaults);
        if (!doc._id) doc._id = demoStore.generateObjectId();
        if (!doc.createdAt) doc.createdAt = now;
        if (!doc.updatedAt) doc.updatedAt = now;
        col.push(doc);
        return wrapDocument(doc, null);
      });
      demoStore.persist();
      return Array.isArray(data) ? created : created[0];
    },

    findByIdAndUpdate(id, update, opts = {}) {
      if (!demoModeActive) return mongooseModel.findByIdAndUpdate(id, update, opts);
      const col = demoStore.getCollection(collectionName);
      const idx = col.findIndex((d) => String(d._id) === String(id));
      if (idx < 0) return new DemoQuery('byId', '__not_found__');
      applyUpdateOperators(col[idx], update);
      col[idx].updatedAt = new Date().toISOString();
      demoStore.persist();
      return new DemoQuery('byId', id);
    },

    async findByIdAndDelete(id) {
      if (!demoModeActive) return mongooseModel.findByIdAndDelete(id);
      const col = demoStore.getCollection(collectionName);
      const idx = col.findIndex((d) => String(d._id) === String(id));
      if (idx < 0) return null;
      const [removed] = col.splice(idx, 1);
      demoStore.persist();
      return wrapDocument(removed, null);
    },

    async updateMany(filter = {}, update = {}) {
      if (!demoModeActive) return mongooseModel.updateMany(filter, update);
      const col = demoStore.getCollection(collectionName);
      let modifiedCount = 0;
      const now = new Date().toISOString();
      for (const doc of col) {
        if (matchesFilter(doc, filter)) {
          applyUpdateOperators(doc, update);
          doc.updatedAt = now;
          modifiedCount += 1;
        }
      }
      if (modifiedCount > 0) demoStore.persist();
      return { modifiedCount };
    },

    async deleteMany(filter = {}) {
      if (!demoModeActive) return mongooseModel.deleteMany(filter);
      const col = demoStore.getCollection(collectionName);
      const before = col.length;
      const remaining = col.filter((d) => !matchesFilter(d, filter));
      col.length = 0;
      col.push(...remaining);
      demoStore.persist();
      return { deletedCount: before - remaining.length };
    },

    async countDocuments(filter = {}) {
      if (!demoModeActive) return mongooseModel.countDocuments(filter);
      const col = demoStore.getCollection(collectionName);
      return col.filter((d) => matchesFilter(d, filter)).length;
    },
  };
}

module.exports = {
  createAdaptiveModel,
  setDemoMode,
  isDemoMode,
};
