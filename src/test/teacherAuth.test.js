import { afterEach, describe, expect, it } from 'vitest';
import { createChildToken } from '../../api/_lib/child-auth.js';
import {
  getTeacherOwnerId,
  issueTeacherSessionFromChildToken,
  verifyTeacherSessionToken,
} from '../../api/_lib/teacher-auth.js';

const originalAllowInsecure = process.env.ALLOW_INSECURE_LOCAL;

afterEach(() => {
  if (originalAllowInsecure === undefined) delete process.env.ALLOW_INSECURE_LOCAL;
  else process.env.ALLOW_INSECURE_LOCAL = originalAllowInsecure;
});

describe('teacher session identity', () => {
  it('uses the active child account parent email as the shared teacher owner', async () => {
    process.env.ALLOW_INSECURE_LOCAL = '1';
    const store = {
      isConfigured: () => true,
      findAccount: async childId => ({
        child_id: childId,
        parent_email: 'Parent@Example.com',
        deleted_at: null,
        token_revoked_at: null,
      }),
    };

    const issued = await issueTeacherSessionFromChildToken(store, createChildToken('kid00000001'));
    const claims = verifyTeacherSessionToken(issued.token);

    expect(issued.childId).toBe('kid00000001');
    expect(claims.email).toBe('parent@example.com');
    expect(getTeacherOwnerId(claims.email)).toBe(getTeacherOwnerId('PARENT@example.com'));
    expect(getTeacherOwnerId('parent@example.com')).not.toBe(getTeacherOwnerId('other@example.com'));
  });

  it('does not issue teacher access without a stored parent email', async () => {
    process.env.ALLOW_INSECURE_LOCAL = '1';
    const store = {
      isConfigured: () => true,
      findAccount: async childId => ({
        child_id: childId,
        parent_email: null,
        deleted_at: null,
        token_revoked_at: null,
      }),
    };

    await expect(
      issueTeacherSessionFromChildToken(store, createChildToken('kid00000001')),
    ).rejects.toMatchObject({ status: 401 });
  });
});
