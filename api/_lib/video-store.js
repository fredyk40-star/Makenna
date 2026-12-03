import { HttpError } from './http.js';
import { isTiDBConfigured } from './tidb-client.js';
import { createTiDBStore } from './store-tidb.js';

export const requireTiDBVideoStore = () => {
  if (!isTiDBConfigured()) {
    throw new HttpError(503, 'Video uploads require the server-side TiDB configuration.');
  }
  const store = createTiDBStore();
  if (!store.isConfigured()) {
    throw new HttpError(503, 'The TiDB video store is unavailable.');
  }
  return store;
};
