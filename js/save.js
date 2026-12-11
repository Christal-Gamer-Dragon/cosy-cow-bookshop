// Saving, in layers, so a shop is never lost.
// 1. Every save is checksummed and written to a scratch slot, read back and checked, and only then
//    promoted to the main slot. The previous main save is kept as "prev".
// 2. The same save is mirrored to IndexedDB.
// 3. Rolling backups: the last 5 snapshots (one every 2 minutes) and one per day for 7 days.
// On load, every copy is checked and the newest healthy one wins.
import { migrate, newState, SAVE_VERSION } from './state.js?v=202612112008';

const KEY = 'dairytale.save';
const K_MAIN = KEY + '.main';
const K_PREV = KEY + '.prev';
const K_TMP = KEY + '.tmp';
const K_RECENT = KEY + '.recent';
const K_DAILY = KEY + '.daily';
const RECENT_MAX = 5;
const DAILY_MAX = 7;
const RECENT_EVERY_MS = 2 * 60 * 1000;
export const CODE_PREFIX = 'DAIRYTALE1:';
export const MAX_SAVE_BYTES = 200000;

// FNV-1a 32 bit, written out twice with different seeds for a 64 bit fingerprint.
export function checksum(str) {
  let h1 = 0x811c9dc5, h2 = 0x01000193 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

export function wrap(state) {
  const data = JSON.stringify(state);
  return { v: SAVE_VERSION, t: Date.now(), sum: checksum(data), data };
}

// Returns a migrated state, or null if the wrapper is damaged.
export function unwrap(w) {
  try {
    if (typeof w === 'string') w = JSON.parse(w);
    if (!w || typeof w.data !== 'string' || checksum(w.data) !== w.sum) return null;
    return migrate(JSON.parse(w.data));
  } catch (e) {
    return null;
  }
}

function lsGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
function lsJSON(k, fallback) { try { return JSON.parse(lsGet(k)) ?? fallback; } catch { return fallback; } }

// ---------- IndexedDB mirror ----------
let dbPromise = null;
function db() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open('dairytale', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('saves');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
  return dbPromise;
}
async function idbPut(key, value) {
  const d = await db();
  if (!d) return false;
  return new Promise((resolve) => {
    try {
      const tx = d.transaction('saves', 'readwrite');
      tx.objectStore('saves').put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch { resolve(false); }
  });
}
async function idbGet(key) {
  const d = await db();
  if (!d) return null;
  return new Promise((resolve) => {
    try {
      const req = d.transaction('saves', 'readonly').objectStore('saves').get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

// ---------- saving ----------
let lastRecentAt = 0;

export function saveNow(state) {
  state.lastSeen = Date.now();
  const w = wrap(state);
  const str = JSON.stringify(w);
  // Write to scratch, read back, verify, then promote.
  if (lsSet(K_TMP, str)) {
    const back = lsGet(K_TMP);
    if (back === str && unwrap(back)) {
      const old = lsGet(K_MAIN);
      if (old && old !== str) lsSet(K_PREV, old);
      lsSet(K_MAIN, str);
    }
  }
  idbPut('main', str);
  const now = Date.now();
  if (now - lastRecentAt > RECENT_EVERY_MS) {
    lastRecentAt = now;
    addBackup(w);
  }
  return w;
}

function dayKey(t) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function summary(state) {
  return { money: Math.floor(state.money), hearts: Math.floor(state.hearts), points: Math.floor(state.reviewPoints) };
}

export function addBackup(w, label) {
  const state = unwrap(w);
  if (!state) return;
  const entry = { ...w, label: label || '', info: summary(state) };
  const recent = lsJSON(K_RECENT, []);
  recent.unshift(entry);
  while (recent.length > RECENT_MAX) recent.pop();
  const daily = lsJSON(K_DAILY, []);
  const dk = dayKey(w.t);
  const i = daily.findIndex((d) => d.day === dk);
  if (i >= 0) daily[i] = { ...entry, day: dk }; else daily.unshift({ ...entry, day: dk });
  daily.sort((a, b) => b.t - a.t);
  while (daily.length > DAILY_MAX) daily.pop();
  if (!lsSet(K_RECENT, JSON.stringify(recent))) {
    // Storage is tight: keep fewer recent backups rather than none.
    lsSet(K_RECENT, JSON.stringify(recent.slice(0, 2)));
  }
  lsSet(K_DAILY, JSON.stringify(daily));
  idbPut('recent', JSON.stringify(recent));
  idbPut('daily', JSON.stringify(daily));
}

// A labelled backup taken right before something big (restore, reset, cloud load).
export function safetyBackup(state, label) {
  addBackup(wrap(state), label);
}

export function listBackups() {
  const recent = lsJSON(K_RECENT, []).map((b) => ({ ...b, kind: 'recent' }));
  const daily = lsJSON(K_DAILY, []).map((b) => ({ ...b, kind: 'daily' }));
  const seen = new Set();
  return [...recent, ...daily]
    .filter((b) => { if (seen.has(b.sum)) return false; seen.add(b.sum); return true; })
    .sort((a, b) => b.t - a.t);
}

// ---------- loading ----------
export async function loadBest() {
  const candidates = [];
  const push = (raw, from) => {
    if (!raw) return;
    try {
      const w = typeof raw === 'string' ? JSON.parse(raw) : raw;
      const state = unwrap(w);
      if (state) candidates.push({ t: w.t || 0, state, from });
    } catch { /* damaged copy, skip it */ }
  };
  push(lsGet(K_MAIN), 'main');
  push(lsGet(K_PREV), 'prev');
  push(lsGet(K_TMP), 'tmp');
  push(await idbGet('main'), 'idb');
  if (candidates.length === 0) {
    for (const b of lsJSON(K_RECENT, [])) push(b, 'recent');
    for (const b of lsJSON(K_DAILY, [])) push(b, 'daily');
    try { for (const b of JSON.parse((await idbGet('recent')) || '[]')) push(b, 'idb-recent'); } catch {}
    try { for (const b of JSON.parse((await idbGet('daily')) || '[]')) push(b, 'idb-daily'); } catch {}
  }
  candidates.sort((a, b) => b.t - a.t);
  if (candidates.length) return { state: candidates[0].state, from: candidates[0].from, fresh: false };
  return { state: newState(), from: 'new', fresh: true };
}

// ---------- persistence and backup codes ----------
export async function askPersist() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch {}
  return false;
}

function toBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function fromBase64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function exportCode(state) {
  return CODE_PREFIX + toBase64(JSON.stringify(wrap(state)));
}

// Returns a state, or throws a friendly error.
export function importCode(code) {
  const clean = (code || '').replace(/\s+/g, '');
  if (!clean.startsWith(CODE_PREFIX)) throw new Error("That doesn't look like a Dairy Tale save code.");
  let w;
  try { w = JSON.parse(fromBase64(clean.slice(CODE_PREFIX.length))); } catch { throw new Error('That save code seems to be cut short. Try copying it again.'); }
  const state = unwrap(w);
  if (!state) throw new Error('That save code is damaged. Try copying it again.');
  return state;
}
