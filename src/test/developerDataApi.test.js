import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  backup: null,
  store: {
    insertDeveloperAuditLogs: vi.fn(),
    listDeveloperAuditLogs: vi.fn(),
    listDeveloperBackups: vi.fn(),
    listAllChildAccounts: vi.fn(),
    listDeveloperTrash: vi.fn(),
    insertDeveloperBackup: vi.fn(),
    findDeveloperBackup: vi.fn(),
    deleteDeveloperBackup: vi.fn(),
    insertAccountIfMissing: vi.fn(),
    insertDeveloperTrashIfMissing: vi.fn(),
    findAccount: vi.fn(),
    upsertChildProgressSnapshot: vi.fn(),
    listChildProgressSnapshots: vi.fn(),
    listDeveloperUpdates: vi.fn(),
    upsertDeveloperUpdates: vi.fn(),
    listActiveAccounts: vi.fn(),
  },
  sendPushToAudience: vi.fn(),
}));

vi.mock('../../api/_lib/store.js', () => ({
  requireStore: () => mocks.store,
}));
vi.mock('../../api/_lib/developer-auth.js', () => ({
  verifySessionToken: token => token === 'valid-session',
}));
vi.mock('../../api/_lib/developer-backup-crypto.js', () => ({
  decryptDeveloperBackup: vi.fn(() => mocks.backup),
  encryptDeveloperBackup: vi.fn(() => ({
    encrypted_payload: 'encrypted',
    encryption_iv: 'iv',
    auth_tag: 'tag',
  })),
}));
vi.mock('../../api/_lib/web-push.js', () => ({
  sendPushToAudience: (...args) => mocks.sendPushToAudience(...args),
}));

const { default: handler } = await import('../../api/developer-data.js');

const makeResponse = () => {
  const res = {
    statusCode: 0,
    body: null,
    status: vi.fn(function setStatus(statusCode) {
      this.statusCode = statusCode;
      return this;
    }),
    json: vi.fn(function setBody(body) {
      this.body = body;
      return this;
    }),
  };
  return res;
};

const makeRequest = (body) => ({ method: 'POST', body, headers: {} });

describe('developer data API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.backup = null;
  });

  it('rejects unauthenticated audit log writes', async () => {
    const res = makeResponse();

    await handler(makeRequest({
      action: 'audit_push',
      logs: [],
      developerToken: 'invalid',
    }), res);

    expect(res.statusCode).toBe(401);
    expect(mocks.store.insertDeveloperAuditLogs).not.toHaveBeenCalled();
  });

  it('persists validated audit entries on the server', async () => {
    const log = {
      id: 'log-1',
      action: 'BACKUP',
      details: { childCount: 2, tokenPrefix: 'must-not-persist' },
      timestamp: '2026-03-21T12:00:00.000Z',
      userAgent: 'test',
    };
    const res = makeResponse();

    await handler(makeRequest({
      action: 'audit_push',
      logs: [log],
      developerToken: 'valid-session',
    }), res);

    expect(res.statusCode).toBe(200);
    expect(mocks.store.insertDeveloperAuditLogs).toHaveBeenCalledWith([{
      id: 'log-1',
      action: 'BACKUP',
      details: { childCount: 2 },
      user_agent: 'test',
      created_at: '2026-03-21T12:00:00.000Z',
    }]);
  });

  it('stores encrypted backup payloads while exposing only their metadata', async () => {
    mocks.store.listAllChildAccounts.mockResolvedValue([{
      child_id: 'kid11111111',
      full_name: 'Learner',
      pin_hash: 'private-hash',
    }]);
    mocks.store.listDeveloperTrash.mockResolvedValue([]);
    mocks.store.listDeveloperBackups.mockResolvedValue([]);
    const res = makeResponse();

    await handler(makeRequest({
      action: 'backup_create',
      developerToken: 'valid-session',
    }), res);

    const [storedBackup] = mocks.store.insertDeveloperBackup.mock.calls[0];
    expect(storedBackup).toMatchObject({
      version: 1,
      encrypted_payload: 'encrypted',
      child_count: 1,
      trash_count: 0,
    });
    expect(res.statusCode).toBe(201);
    expect(JSON.stringify(res.body)).not.toContain('private-hash');
    expect(res.body.backup).not.toHaveProperty('encrypted_payload');
  });

  it('merges backup records without overwriting existing account data', async () => {
    mocks.store.findDeveloperBackup.mockResolvedValue({ id: 'backup-id' });
    mocks.backup = {
      version: 1,
      childAccounts: [
        { child_id: 'kid11111111', full_name: 'Restorable' },
        { child_id: 'kid22222222', full_name: 'Existing' },
      ],
      trashBin: [{ child_id: 'kid33333333', full_name: 'Deleted' }],
    };
    mocks.store.insertAccountIfMissing
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);
    mocks.store.insertDeveloperTrashIfMissing.mockResolvedValue(true);
    const res = makeResponse();

    await handler(makeRequest({
      action: 'backup_restore',
      backupId: '123e4567-e89b-42d3-a456-426614174000',
      developerToken: 'valid-session',
    }), res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      restoredAccounts: 1,
      skippedAccounts: 1,
      restoredTrash: 1,
    });
    expect(mocks.store.insertAccountIfMissing).toHaveBeenCalledTimes(2);
    expect(mocks.store.insertDeveloperTrashIfMissing).toHaveBeenCalledWith({
      child_id: 'kid33333333',
      full_name: 'Deleted',
    });
    expect(mocks.store.upsertDeveloperTrash).toBeUndefined();
  });

  it('returns child activity without credential or parent-private fields', async () => {
    mocks.store.findAccount.mockResolvedValue({
      child_id: 'kid12345678',
      full_name: 'Learner',
      avatar: 'owl',
      created_at: '2026-01-01T00:00:00.000Z',
      last_login: '2026-02-01T00:00:00.000Z',
      updated_at: '2026-02-02T00:00:00.000Z',
      progress: { alphabet: { a: true } },
      parent_email: 'private@example.test',
      pin_hash: 'secret-hash',
    });
    mocks.store.listChildProgressSnapshots.mockResolvedValue([]);
    const res = makeResponse();

    await handler(makeRequest({
      action: 'child_details',
      childId: 'kid12345678',
      developerToken: 'valid-session',
    }), res);

    expect(res.statusCode).toBe(200);
    expect(res.body.child).toMatchObject({
      childId: 'kid12345678',
      progress: { lettersMastered: 1 },
      progressHistory: [],
    });
    expect(JSON.stringify(res.body)).not.toContain('private@example.test');
    expect(JSON.stringify(res.body)).not.toContain('secret-hash');
  });

  it('sends an app-update push only when an update first becomes active', async () => {
    mocks.store.listDeveloperUpdates.mockResolvedValue([{
      id: 'release-2',
      status: 'preview',
    }]);
    mocks.store.listActiveAccounts.mockResolvedValue([{ child_id: 'kid12345678' }]);
    mocks.sendPushToAudience.mockResolvedValue({ sent: 1 });
    const update = {
      id: 'release-2',
      version: '2.0',
      status: 'active',
      target: 'all',
      changelog: 'New learning activities',
    };

    const first = makeResponse();
    await handler(makeRequest({
      action: 'updates_push',
      updates: [update],
      developerToken: 'valid-session',
    }), first);

    expect(mocks.sendPushToAudience).toHaveBeenCalledWith(
      mocks.store,
      'updates',
      expect.objectContaining({ title: 'Makenna Learning Lab update 2.0' }),
      ['kid12345678'],
    );
    expect(first.body.notificationDeliveries).toEqual([{ sent: 1 }]);

    mocks.store.listDeveloperUpdates.mockResolvedValue([{ id: 'release-2', status: 'active' }]);
    const repeated = makeResponse();
    await handler(makeRequest({
      action: 'updates_push',
      updates: [update],
      developerToken: 'valid-session',
    }), repeated);
    expect(mocks.sendPushToAudience).toHaveBeenCalledOnce();
  });
});
