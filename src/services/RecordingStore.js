/**
 * RecordingStore - IndexedDB persistence for music recordings (per child).
 * Stores audio blobs so recordings survive reloads and are scoped by child.
 */
const DB_NAME = 'makenna_recordings';
const DB_VERSION = 1;
const STORE = 'recordings';

const openDb = () => new Promise((resolve, reject) => {
  if (typeof indexedDB === 'undefined') {
    reject(new Error('IndexedDB not available'));
    return;
  }
  const req = indexedDB.open(DB_NAME, DB_VERSION);
  req.onupgradeneeded = () => {
    const db = req.result;
    if (!db.objectStoreNames.contains(STORE)) {
      const store = db.createObjectStore(STORE, { keyPath: 'id' });
      store.createIndex('childId', 'childId', { unique: false });
      store.createIndex('childSong', ['childId', 'songId'], { unique: true });
    }
  };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error || new Error('Failed to open recordings DB'));
});

const withStore = async (mode, fn) => {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const store = tx.objectStore(STORE);
      let result;
      try {
        result = fn(store, tx);
      } catch (err) {
        reject(err);
        return;
      }
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('Recording transaction failed'));
      tx.onabort = () => reject(tx.error || new Error('Recording transaction aborted'));
    });
  } finally {
    db.close();
  }
};

const normalizeChild = (childId) => String(childId || 'anonymous').toLowerCase();
const makeId = (childId, songId) => `${normalizeChild(childId)}:${String(songId)}`;

export const RecordingStore = {
  async save({ childId, songId, blob, mimeType, duration = 0 }) {
    const id = makeId(childId, songId);
    const record = {
      id,
      childId: normalizeChild(childId),
      songId: String(songId),
      blob,
      mimeType: mimeType || blob?.type || 'audio/webm',
      duration,
      createdAt: new Date().toISOString(),
    };
    await withStore('readwrite', (store) => { store.put(record); });
    return id;
  },

  async get(childId, songId) {
    const id = makeId(childId, songId);
    return withStore('readonly', (store) => new Promise((resolve, reject) => {
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    }));
  },

  async getUrl(childId, songId) {
    const rec = await this.get(childId, songId);
    if (!rec?.blob) return null;
    return URL.createObjectURL(rec.blob);
  },

  async delete(childId, songId) {
    const id = makeId(childId, songId);
    await withStore('readwrite', (store) => { store.delete(id); });
  },

  async listByChild(childId) {
    const normalized = normalizeChild(childId);
    return withStore('readonly', (store) => new Promise((resolve, reject) => {
      const idx = store.index('childId');
      const req = idx.getAll(normalized);
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    }));
  },
};

export default RecordingStore;
