import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DeveloperService } from './DeveloperService';
import { StorageService } from './StorageService';

describe('DeveloperService server-backed developer data', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates server backups and lists metadata through the protected API', async () => {
    const postApi = vi.spyOn(DeveloperService, '_postApi')
      .mockResolvedValueOnce({ backup: { id: 'backup-id', childCount: 2 } })
      .mockResolvedValueOnce({ backups: [{ id: 'backup-id', childCount: 2 }] });
    vi.spyOn(DeveloperService, 'getSessionToken').mockReturnValue('developer-session');

    await expect(DeveloperService.createBackup()).resolves.toEqual({
      id: 'backup-id',
      childCount: 2,
    });
    await expect(DeveloperService.getBackups()).resolves.toEqual([
      { id: 'backup-id', childCount: 2 },
    ]);
    expect(postApi).toHaveBeenNthCalledWith(1, 'developer-data', {
      action: 'backup_create',
      developerToken: 'developer-session',
    });
    expect(postApi).toHaveBeenNthCalledWith(2, 'developer-data', {
      action: 'backups_list',
      developerToken: 'developer-session',
    });
  });

  it('restores by server backup ID and leaves client account storage untouched', async () => {
    const restoreResult = { restoredAccounts: 1, skippedAccounts: 2, restoredTrash: 1 };
    const postApi = vi.spyOn(DeveloperService, '_postApi').mockResolvedValue(restoreResult);
    vi.spyOn(DeveloperService, 'getSessionToken').mockReturnValue('developer-session');
    localStorage.setItem('makenna_child_accounts', JSON.stringify([{ childId: 'existing' }]));

    await expect(DeveloperService.restoreBackup('backup-id')).resolves.toEqual(restoreResult);
    expect(postApi).toHaveBeenCalledWith('developer-data', {
      action: 'backup_restore',
      backupId: 'backup-id',
      developerToken: 'developer-session',
    });
    expect(localStorage.getItem('makenna_child_accounts')).toEqual(
      JSON.stringify([{ childId: 'existing' }]),
    );
  });

  it('keeps audit entries queued locally until a developer session is available', () => {
    vi.spyOn(DeveloperService, 'getSessionToken').mockReturnValue(null);

    const entry = DeveloperService.logAction('FEATURE_TOGGLE', { feature: 'offlineMode' });

    expect(StorageService.get('makenna_pending_developer_audit_v1')).toMatchObject([
      { id: entry.id, action: 'FEATURE_TOGGLE', details: { feature: 'offlineMode' } },
    ]);
  });

  it('redacts secrets from persistent audit detail payloads', () => {
    expect(DeveloperService._sanitizeAuditDetails({
      tokenPrefix: 'private-token',
      nested: { password: 'private-password', feature: 'offlineMode' },
    })).toEqual({
      nested: { feature: 'offlineMode' },
    });
  });

  it('flushes new audit entries added while an earlier batch is in flight', async () => {
    vi.spyOn(DeveloperService, 'getSessionToken').mockReturnValue('developer-session');
    let finishFirstRequest;
    const postApi = vi.spyOn(DeveloperService, '_postApi')
      .mockImplementationOnce(() => new Promise(resolve => { finishFirstRequest = resolve; }))
      .mockResolvedValue({ success: true });

    DeveloperService.logAction('FIRST_EVENT');
    await vi.waitFor(() => expect(postApi).toHaveBeenCalledTimes(1));
    DeveloperService.logAction('SECOND_EVENT');
    finishFirstRequest({ success: true });
    await vi.waitFor(() => expect(postApi).toHaveBeenCalledTimes(2));
    await DeveloperService._syncPendingAuditLogs();

    expect(postApi.mock.calls.map(([, body]) => body.logs[0].action)).toEqual([
      'FIRST_EVENT',
      'SECOND_EVENT',
    ]);
    expect(StorageService.get('makenna_pending_developer_audit_v1')).toEqual([]);
  });

  it('records sync time without dropping existing sync status', () => {
    localStorage.setItem('makenna_sync_status_v1', JSON.stringify({
      enabled: true,
      pendingCount: 2,
      lastError: 'previous error',
    }));

    DeveloperService.setLastSyncTime('2026-11-27T15:00:00.000Z');

    expect(JSON.parse(localStorage.getItem('makenna_sync_status_v1'))).toMatchObject({
      enabled: true,
      pendingCount: 2,
      lastError: 'previous error',
      lastSync: '2026-11-27T15:00:00.000Z',
    });
  });
});
