import { randomUUID } from 'node:crypto';
import { requireStore } from './_lib/store.js';
import { verifySessionToken } from './_lib/developer-auth.js';
import { HttpError, json, readBody, requirePost, withErrors } from './_lib/http.js';
import { decryptDeveloperBackup, encryptDeveloperBackup } from './_lib/developer-backup-crypto.js';
import { recordChildProgressSnapshot, summarizeChildProgress } from './_lib/child-progress.js';
import { validateChildId } from './_lib/child-auth.js';
import { sendPushToAudience } from './_lib/web-push.js';

const requireDeveloper = (body) => {
  if (!verifySessionToken(body.developerToken || body.sessionToken)) {
    throw new HttpError(401, 'Developer session is invalid. Please sign in again.');
  }
};

const flagsFromRow = (row) => ({ ...(row?.flags || {}) });

const updateFromRow = (row) => ({
  id: row.id,
  version: row.version,
  type: row.type || 'feature',
  changelog: row.changelog || '',
  target: row.target || 'all',
  targetIds: row.target_ids || [],
  previewChildren: row.preview_children || [],
  status: row.status || 'preview',
  timestamp: row.created_at,
});

const updateToRow = (update) => ({
  id: update.id,
  version: update.version,
  type: update.type || 'feature',
  changelog: update.changelog || '',
  target: update.target || 'all',
  target_ids: Array.isArray(update.targetIds) ? update.targetIds : [],
  preview_children: Array.isArray(update.previewChildren) ? update.previewChildren : [],
  status: update.status || 'preview',
  created_at: update.timestamp || new Date().toISOString(),
  updated_at: new Date().toISOString(),
});

const trashFromRow = (row) => ({
  childId: row.child_id,
  fullName: row.full_name,
  avatar: row.avatar || 'default',
  progress: row.progress || {},
  settings: row.settings || {},
  createdAt: row.created_at,
  deletedAt: row.deleted_at,
});

const trashToRow = (entry) => ({
  child_id: entry.childId,
  full_name: entry.fullName,
  avatar: entry.avatar || 'default',
  progress: entry.progress || {},
  settings: entry.settings || {},
  created_at: entry.createdAt || new Date().toISOString(),
  deleted_at: entry.deletedAt || new Date().toISOString(),
});

const backupToPublic = (row) => ({
  id: row.id,
  version: Number(row.version),
  childCount: Number(row.child_count),
  trashCount: Number(row.trash_count),
  timestamp: row.created_at,
});

const backupIdFromBody = (body) => {
  const backupId = typeof body.backupId === 'string' ? body.backupId : '';
  if (!/^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(backupId)) {
    throw new HttpError(400, 'Invalid backup ID.');
  }
  return backupId;
};

const sanitizeAuditDetails = (details, depth = 0) => {
  if (depth > 4) return '[truncated]';
  if (Array.isArray(details)) {
    return details.slice(0, 50).map(value => sanitizeAuditDetails(value, depth + 1));
  }
  if (!details || typeof details !== 'object') {
    return typeof details === 'string' ? details.slice(0, 1000) : details;
  }
  return Object.fromEntries(
    Object.entries(details)
      .filter(([key]) => !/(token|password|secret|credential|pin|authorization)/i.test(key))
      .slice(0, 50)
      .map(([key, value]) => [key, sanitizeAuditDetails(value, depth + 1)]),
  );
};

const validateBackupData = (backup) => {
  if (
    backup?.version !== 1
    || !Array.isArray(backup.childAccounts)
    || !Array.isArray(backup.trashBin)
    || backup.childAccounts.some(account => !account?.child_id || !account?.full_name)
    || backup.trashBin.some(entry => !entry?.child_id || !entry?.full_name)
  ) {
    throw new HttpError(422, 'This backup is incomplete or has an unsupported format.');
  }
  return backup;
};

const publicChildDetails = (row, progressHistory) => ({
  childId: row.child_id,
  fullName: row.full_name,
  avatar: row.avatar || 'default',
  createdAt: row.created_at,
  lastLogin: row.last_login,
  updatedAt: row.updated_at,
  progress: summarizeChildProgress(row.progress),
  progressHistory,
});

const validAuditLog = (entry) => {
  if (
    !entry || typeof entry !== 'object'
    || typeof entry.id !== 'string' || entry.id.length < 1 || entry.id.length > 128
    || typeof entry.action !== 'string' || !/^[\w:-]{1,100}$/.test(entry.action)
    || typeof entry.timestamp !== 'string' || !Number.isFinite(Date.parse(entry.timestamp))
    || !entry.details || typeof entry.details !== 'object' || Array.isArray(entry.details)
  ) return null;

  const details = sanitizeAuditDetails(entry.details);
  if (JSON.stringify(details).length > 8000) return null;
  return {
    id: entry.id,
    action: entry.action,
    details,
    user_agent: typeof entry.userAgent === 'string' ? entry.userAgent.slice(0, 512) : '',
    created_at: new Date(entry.timestamp).toISOString(),
  };
};

const handler = async (req, res) => {
  requirePost(req, res);
  const body = readBody(req);
  requireDeveloper(body);
  const client = requireStore();

  switch (body.action) {
    case 'audit_push': {
      if (!Array.isArray(body.logs) || body.logs.length > 100) {
        throw new HttpError(400, 'Send up to 100 audit log entries at a time.');
      }
      const logs = body.logs.map(validAuditLog);
      if (logs.some(log => !log)) throw new HttpError(400, 'One or more audit log entries are invalid.');
      await client.insertDeveloperAuditLogs(logs);
      return json(res, 200, { success: true, count: logs.length });
    }
    case 'audit_pull': {
      const rows = await client.listDeveloperAuditLogs(500);
      return json(res, 200, {
        success: true,
        logs: (rows || []).map(row => ({
          id: row.id,
          action: row.action,
          details: row.details || {},
          userAgent: row.user_agent || '',
          timestamp: row.created_at,
        })),
      });
    }
    case 'backups_list': {
      const rows = await client.listDeveloperBackups(10);
      return json(res, 200, { success: true, backups: (rows || []).map(backupToPublic) });
    }
    case 'backup_create': {
      const [childAccounts, trashRows] = await Promise.all([
        client.listAllChildAccounts(),
        client.listDeveloperTrash(),
      ]);
      const backupData = {
        version: 1,
        childAccounts: childAccounts || [],
        trashBin: trashRows || [],
      };
      const now = new Date().toISOString();
      const row = {
        id: randomUUID(),
        version: 1,
        ...encryptDeveloperBackup(backupData),
        child_count: backupData.childAccounts.length,
        trash_count: backupData.trashBin.length,
        created_at: now,
      };
      await client.insertDeveloperBackup(row);
      const allBackups = await client.listDeveloperBackups(1000);
      for (const oldBackup of (allBackups || []).slice(10)) {
        await client.deleteDeveloperBackup(oldBackup.id);
      }
      return json(res, 201, { success: true, backup: backupToPublic(row) });
    }
    case 'backup_preview': {
      const backupId = backupIdFromBody(body);
      const row = await client.findDeveloperBackup(backupId);
      if (!row) throw new HttpError(404, 'Backup not found.');
      const backup = validateBackupData(decryptDeveloperBackup(row));
      return json(res, 200, {
        success: true,
        preview: {
          ...backupToPublic(row),
          childCount: backup.childAccounts.length,
          trashCount: backup.trashBin.length,
        },
      });
    }
    case 'backup_restore': {
      const backupId = backupIdFromBody(body);
      const row = await client.findDeveloperBackup(backupId);
      if (!row) throw new HttpError(404, 'Backup not found.');
      const backup = validateBackupData(decryptDeveloperBackup(row));
      let restoredAccounts = 0;
      let skippedAccounts = 0;
      let restoredTrash = 0;

      for (const account of backup.childAccounts) {
        if (await client.insertAccountIfMissing(account)) restoredAccounts += 1;
        else skippedAccounts += 1;
      }

      for (const entry of backup.trashBin) {
        if (await client.insertDeveloperTrashIfMissing(entry)) restoredTrash += 1;
      }
      return json(res, 200, {
        success: true,
        restoredAccounts,
        skippedAccounts,
        restoredTrash,
      });
    }
    case 'child_details': {
      const childId = typeof body.childId === 'string' ? body.childId.trim() : '';
      if (!validateChildId(childId)) throw new HttpError(400, 'Invalid child ID.');
      const row = await client.findAccount(childId);
      if (!row || row.deleted_at) throw new HttpError(404, 'Child account not found.');
      const now = new Date().toISOString();
      await recordChildProgressSnapshot(client, childId, row.progress, now);
      const history = await client.listChildProgressSnapshots(childId, 30);
      return json(res, 200, {
        success: true,
        child: publicChildDetails(row, (history || []).map(item => ({
          recordedAt: item.recorded_at,
          ...summarizeChildProgress(item.progress),
        })).reverse()),
      });
    }
    case 'flags_push': {
      await client.upsertFeatureFlags({
        id: 'default',
        flags: body.flags && typeof body.flags === 'object' ? body.flags : {},
        updated_at: new Date().toISOString(),
      });
      return json(res, 200, { success: true });
    }
    case 'flags_pull': {
      const row = await client.findFeatureFlags();
      return json(res, 200, { success: true, flags: flagsFromRow(row) });
    }
    case 'updates_push': {
      const updates = Array.isArray(body.updates) ? body.updates : [];
      const previousUpdates = await client.listDeveloperUpdates();
      const previousById = new Map((previousUpdates || []).map(update => [update.id, update]));
      await client.upsertDeveloperUpdates(updates.map(updateToRow));
      const newlyActive = updates.filter(update => (
        update?.id
        && update.status === 'active'
        && previousById.get(update.id)?.status !== 'active'
      ));
      const deliveries = [];
      if (newlyActive.length) {
        const activeAccounts = await client.listActiveAccounts();
        const activeIds = new Set((activeAccounts || []).map(account => account.child_id));
        for (const update of newlyActive) {
          let audience = null;
          if (update.target === 'all' || !update.target) {
            audience = [...activeIds];
          } else if (update.target === 'children' || update.target === 'selected') {
            audience = (Array.isArray(update.targetIds) ? update.targetIds : [])
              .filter(childId => activeIds.has(childId));
          } else {
            continue;
          }
          try {
            deliveries.push(await sendPushToAudience(client, 'updates', {
              id: `active_update_${String(update.id).slice(0, 100)}`,
              title: `Makenna Learning Lab update ${String(update.version || '').slice(0, 32)}`,
              body: String(update.changelog || 'A new app update is ready.')
                .replace(/\s+/g, ' ')
                .slice(0, 180),
              url: '/settings',
              tag: `active_update_${String(update.id).slice(0, 100)}`,
            }, audience));
          } catch (error) {
            console.warn('An app update was activated, but push notifications could not be delivered:', error.message);
            deliveries.push({ failed: 1 });
          }
        }
      }
      return json(res, 200, { success: true, count: updates.length, notificationDeliveries: deliveries });
    }
    case 'updates_pull': {
      const rows = await client.listDeveloperUpdates();
      return json(res, 200, { success: true, updates: (rows || []).map(updateFromRow) });
    }
    case 'trash_push': {
      await client.upsertDeveloperTrash(trashToRow(body.entry || {}));
      return json(res, 200, { success: true });
    }
    case 'trash_pull': {
      const rows = await client.listDeveloperTrash();
      return json(res, 200, { success: true, entries: (rows || []).map(trashFromRow) });
    }
    case 'trash_delete': {
      await client.deleteDeveloperTrash(body.childId);
      return json(res, 200, { success: true });
    }
    default:
      return json(res, 400, { success: false, error: 'Unknown action' });
  }
};

export default withErrors(handler);
