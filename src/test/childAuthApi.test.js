import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { authState } = vi.hoisted(() => ({ authState: { store: null } }));

vi.mock('../../api/_lib/store.js', () => ({
  requireStore: () => authState.store,
  storeForClient: client => client,
}));

import childAuthHandler from '../../api/child-auth.js';
import { createSessionToken } from '../../api/_lib/developer-auth.js';

const childId = 'kid12345678';

const invoke = async (body) => {
  const req = { method: 'POST', body, headers: {} };
  const res = {
    statusCode: null,
    payload: null,
    setHeader: vi.fn(),
    status(status) {
      this.statusCode = status;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
  await childAuthHandler(req, res);
  return res;
};

describe('child-auth push subscription lifecycle', () => {
  beforeEach(() => {
    vi.stubEnv('DEVELOPER_JWT_SECRET', 'test-developer-secret');
    vi.stubEnv('CHILD_SESSION_SECRET', 'test-child-secret');
    authState.store = {
      isConfigured: () => false,
      findAccount: vi.fn(async () => ({
        child_id: childId,
        full_name: 'Ama',
        parent_email: 'parent@example.com',
        deleted_at: null,
      })),
      findVerifiedSupportRequest: vi.fn(async () => true),
      updateAccount: vi.fn(async () => {}),
      deletePushSubscriptionsForChild: vi.fn(async () => {}),
      deletePushDeliveriesForChild: vi.fn(async () => {}),
    };
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('clears push subscriptions and delivery records when recovery revokes device tokens', async () => {
    const response = await invoke({
      action: 'issue_temp_password',
      childId,
      parentEmail: 'parent@example.com',
      developerToken: createSessionToken(),
    });

    expect(response.statusCode).toBe(200);
    expect(authState.store.updateAccount).toHaveBeenCalledWith(
      childId,
      expect.objectContaining({ requires_credential_reset: true }),
    );
    expect(authState.store.deletePushSubscriptionsForChild).toHaveBeenCalledWith(childId);
    expect(authState.store.deletePushDeliveriesForChild).toHaveBeenCalledWith(childId);
  });
});
