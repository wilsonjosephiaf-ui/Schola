(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ScholaDataTools = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const FORMAT = "schola-progress-backup";
  const SCHEMA_VERSION = 1;
  const APP_NAME = "Schola National 5";
  const PREFIX = "s4v3_";
  const MAX_BACKUP_BYTES = 10 * 1024 * 1024;

  function byteLength(value) {
    return new TextEncoder().encode(String(value)).length;
  }

  function isPlainObject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
  }

  function parseStoredValue(key, raw) {
    if (typeof raw !== "string") throw new Error("Invalid stored value for " + key);
    try {
      return JSON.parse(raw);
    } catch (_) {
      throw new Error("Stored progress is corrupted at " + key + ". Export cannot continue until it is repaired.");
    }
  }

  function collectRawProgress(storage) {
    if (!storage || !Number.isInteger(storage.length) || typeof storage.key !== "function") {
      throw new TypeError("A Web Storage-compatible object is required.");
    }
    const data = {};
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (typeof key !== "string" || !key.startsWith(PREFIX)) continue;
      data[key] = storage.getItem(key);
    }
    return data;
  }

  function collectProgress(storage) {
    const data = collectRawProgress(storage);
    for (const [key, raw] of Object.entries(data)) parseStoredValue(key, raw);
    return data;
  }

  function createBackup(storage, now) {
    const timestamp = now === undefined ? new Date().toISOString() : new Date(now).toISOString();
    const payload = {
      format: FORMAT,
      schemaVersion: SCHEMA_VERSION,
      app: APP_NAME,
      exportedAt: timestamp,
      data: collectProgress(storage)
    };
    const serialized = JSON.stringify(payload, null, 2);
    if (byteLength(serialized) > MAX_BACKUP_BYTES) {
      throw new Error("The progress backup is larger than the 10 MB safety limit.");
    }
    return payload;
  }

  function validateBackup(payload) {
    if (!isPlainObject(payload)) throw new Error("The selected file is not a valid Schola backup.");
    if (payload.format !== FORMAT || payload.schemaVersion !== SCHEMA_VERSION || payload.app !== APP_NAME) {
      throw new Error("This backup format or version is not supported by this Schola release.");
    }
    if (!isPlainObject(payload.data)) throw new Error("The backup does not contain a valid progress data object.");
    const normalized = {};
    const keys = Object.keys(payload.data);
    if (keys.length > 500) throw new Error("The backup contains too many data entries.");
    for (const key of keys) {
      if (!/^s4v3_[A-Za-z0-9_-]{1,120}$/.test(key)) {
        throw new Error("The backup contains an unsupported data key: " + key);
      }
      const raw = payload.data[key];
      if (typeof raw !== "string" || byteLength(raw) > MAX_BACKUP_BYTES) {
        throw new Error("The backup contains an invalid value for " + key + ".");
      }
      try {
        JSON.parse(raw);
      } catch (_) {
        throw new Error("The backup contains corrupted progress data for " + key + ".");
      }
      normalized[key] = raw;
    }
    const serialized = JSON.stringify(payload);
    if (byteLength(serialized) > MAX_BACKUP_BYTES) {
      throw new Error("The selected backup is larger than the 10 MB safety limit.");
    }
    return {
      format: FORMAT,
      schemaVersion: SCHEMA_VERSION,
      app: APP_NAME,
      exportedAt: typeof payload.exportedAt === "string" ? payload.exportedAt : "",
      data: normalized
    };
  }

  function mergeProgress(existing, incoming) {
    const merged = { ...(isPlainObject(existing) ? existing : {}), ...(isPlainObject(incoming) ? incoming : {}) };
    const doneKey = PREFIX + "done";
    try {
      const currentDone = JSON.parse((existing || {})[doneKey] || "{}");
      const importedDone = JSON.parse((incoming || {})[doneKey] || "{}");
      if (isPlainObject(currentDone) && isPlainObject(importedDone)) {
        const union = { ...currentDone };
        for (const [subject, values] of Object.entries(importedDone)) {
          if (Array.isArray(values)) {
            union[subject] = [...new Set([...(Array.isArray(union[subject]) ? union[subject] : []), ...values])];
          }
        }
        merged[doneKey] = JSON.stringify(union);
      }
    } catch (_) {
      // validateBackup has already validated imported data. Preserve the best available value.
    }
    return merged;
  }

  function restoreBackup(storage, payload) {
    const validated = validateBackup(payload);
    const existing = collectRawProgress(storage);
    const merged = mergeProgress(existing, validated.data);
    const before = new Map();
    const keys = Object.keys(merged);
    for (const key of keys) before.set(key, storage.getItem(key));

    try {
      for (const key of keys) storage.setItem(key, merged[key]);
    } catch (error) {
      // Best-effort rollback so a quota/storage error does not leave a half-imported backup.
      for (const [key, oldValue] of before.entries()) {
        try {
          if (oldValue === null) storage.removeItem(key);
          else storage.setItem(key, oldValue);
        } catch (_) { /* preserve the original storage error */ }
      }
      throw new Error("Schola could not restore the backup. Existing progress was preserved where browser storage allowed. " + (error && error.message ? error.message : ""));
    }
    return { imported: Object.keys(validated.data).length, total: keys.length };
  }

  return Object.freeze({
    FORMAT, SCHEMA_VERSION, APP_NAME, PREFIX, MAX_BACKUP_BYTES,
    escapeHtml(value) {
      return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[char]);
    },
    collectRawProgress, collectProgress, createBackup, validateBackup, mergeProgress, restoreBackup
  });
});
