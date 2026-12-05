// Optional cloud save with Firebase. Loaded only when a player uses it.
// Each shop is one Firestore document at shops/{cloudCode}. The code is the secret:
// there is no listing, so a shop can only be fetched by someone who knows its code.
import { CODE_WORDS } from './data.js?v=202612051805';
import { wrap, unwrap, MAX_SAVE_BYTES } from './save.js?v=202612051805';
import { SAVE_VERSION } from './state.js?v=202612051805';

const firebaseConfig = {
  apiKey: 'AIzaSyCjPSmA9whaV1745qbQEAQwHcGn3Y80q2k',
  authDomain: 'booksim-c52b9.firebaseapp.com',
  projectId: 'booksim-c52b9',
  storageBucket: 'booksim-c52b9.firebasestorage.app',
  messagingSenderId: '818929047179',
  appId: '1:818929047179:web:27fcf5e7a639a7cc9ee68e',
};

let ready = null;
function connect() {
  if (ready) return ready;
  ready = (async () => {
    const fb = await import('../vendor/firebase.js?v=202612051805');
    const app = fb.initializeApp(firebaseConfig);
    const auth = fb.getAuth(app);
    await fb.signInAnonymously(auth);
    const db = fb.initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
    return { fb, db };
  })();
  ready.catch(() => { ready = null; });
  return ready;
}

export function newCloudCode() {
  const pick = () => {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0];
  };
  const words = [];
  for (let i = 0; i < 4; i++) words.push(CODE_WORDS[pick() % CODE_WORDS.length]);
  const digits = String(pick() % 10000).padStart(4, '0');
  return ['MOO', ...words, digits].join('-');
}

export function cleanCode(code) {
  return (code || '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export async function cloudSave(state) {
  const code = state.settings.cloudCode;
  if (!code || code.length < 20) throw new Error('No cloud code yet');
  const save = JSON.stringify(wrap(state));
  if (save.length > MAX_SAVE_BYTES) throw new Error('This save is too big for the cloud');
  const { fb, db } = await connect();
  await fb.setDoc(fb.doc(db, 'shops', code), { save, version: SAVE_VERSION, updatedAt: Date.now() });
  return true;
}

// Returns { state, updatedAt } or throws a friendly error.
export async function cloudLoad(rawCode) {
  const code = cleanCode(rawCode);
  if (code.length < 20) throw new Error('That cloud code looks too short. It should look like MOO-PEACH-LANTERN-CLOVER-TEAPOT-4821.');
  const { fb, db } = await connect();
  const snap = await fb.getDoc(fb.doc(db, 'shops', code));
  if (!snap.exists()) throw new Error("No shop found with that cloud code. Check each word and try again.");
  const data = snap.data();
  const state = unwrap(data.save);
  if (!state) throw new Error('That cloud save is damaged, so it was not loaded.');
  state.settings.cloudCode = code;
  return { state, updatedAt: data.updatedAt || 0 };
}
