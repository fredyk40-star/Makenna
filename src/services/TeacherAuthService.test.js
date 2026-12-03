import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getActiveChildId: vi.fn(),
  getChildToken: vi.fn(),
}));

vi.mock('./ChildAccountService', () => ({
  ChildAccountService: {
    getActiveChildId: mocks.getActiveChildId,
    getChildToken: mocks.getChildToken,
  },
}));

import TeacherAuthService from './TeacherAuthService';

describe('TeacherAuthService', () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.getActiveChildId.mockReturnValue('kid-123');
    mocks.getChildToken.mockReturnValue('child-session-token');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: 'teacher-session-token', expiresIn: 1800 }),
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('uses the active child token to obtain a teacher session', async () => {
    await expect(TeacherAuthService.ensureSession()).resolves.toBe('teacher-session-token');

    expect(mocks.getChildToken).toHaveBeenCalledWith('kid-123');
    expect(fetch).toHaveBeenCalledWith('/api/teacher-auth', expect.objectContaining({
      body: JSON.stringify({ action: 'session', childToken: 'child-session-token' }),
    }));
  });

  it('explains when the active learner must sign in again', async () => {
    mocks.getChildToken.mockReturnValue(null);

    await expect(TeacherAuthService.ensureSession())
      .rejects.toThrow('Sign in is required before teacher actions.');
  });
});
