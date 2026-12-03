/**
 * Progress that older screens still keep outside the child account record.
 *
 * These keys are attached to the account's settings during cloud sync so a
 * second device does not lose games, music, rewards or analytics that never
 * travelled through ChildAccountService. Credentials and unrelated origin data
 * are deliberately excluded.
 */
import { StorageService } from './StorageService';

const SYNC_PATTERNS = [
  /^game_(progress|achievements|stats|favorites)$/,
  /^reading_(analytics|progress)$/,
  /^adaptive_learning_data$/,
  /^numbers_assessment_data$/,
  /^makenna_(gamification_state|rewards_store|achievements|daily_missions|analytics_events|analytics_config)$/,
  /^music_(progress_.+|game_favorites)$/,
  /^word_builder_data$/,
  /^story_engine_data$/,
];

const isSyncedKey = key => typeof key === 'string' && SYNC_PATTERNS.some(pattern => pattern.test(key));

export const collectSyncedLocalData = () => {
  if (typeof localStorage === 'undefined') return {};
  const data = {};
  Object.keys(localStorage).filter(isSyncedKey).forEach((key) => {
    const value = StorageService.get(key, null);
    if (value !== null && value !== undefined) data[key] = value;
  });
  return data;
};

const hasTimestamp = (value) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const raw = value.updatedAt || value.updated_at || value.lastUpdated || value.last_updated || value.timestamp;
  if (typeof raw !== 'string') return false;
  const time = Date.parse(raw);
  return Number.isFinite(time);
};

const isNewer = (incoming, local) => {
  if (!hasTimestamp(incoming) || !hasTimestamp(local)) return false;
  const incomingTime = Date.parse(incoming.updatedAt || incoming.updated_at || incoming.lastUpdated || incoming.last_updated || incoming.timestamp);
  const localTime = Date.parse(local.updatedAt || local.updated_at || local.lastUpdated || local.last_updated || local.timestamp);
  return incomingTime > localTime;
};

/**
 * Restore cloud-synced keys. Missing keys are restored as before, but records
 * that carry server/object timestamps replace stale local values so an older
 * device cannot keep a stale copy forever.
 */
export const restoreSyncedLocalData = (data) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 0;
  let restored = 0;
  Object.entries(data).forEach(([key, value]) => {
    if (!isSyncedKey(key) || value === null || value === undefined) return;
    const existing = StorageService.get(key, null);
    if (existing === null || existing === undefined || isNewer(value, existing)) {
      StorageService.set(key, value);
      restored += 1;
    }
  });
  return restored;
};

export default { collectSyncedLocalData, restoreSyncedLocalData };
