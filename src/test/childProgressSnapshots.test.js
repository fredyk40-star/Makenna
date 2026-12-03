import { describe, expect, it, vi } from 'vitest';
import { recordChildProgressSnapshot, summarizeChildProgress } from '../../api/_lib/child-progress.js';

describe('child progress snapshots', () => {
  it('summarizes alphabet, number, time, and achievement progress', () => {
    expect(summarizeChildProgress({
      alphabet_progress: { completed: ['a', 'b'] },
      numbers_progress: { skills: { one: true, two: true, three: true } },
      totalTime: 12,
      achievements: { first: true },
    })).toEqual({
      lettersMastered: 2,
      numbersMastered: 3,
      totalTime: 12,
      achievements: 1,
    });
  });

  it('stores a stable hash for duplicate progress without exposing the full account', async () => {
    const client = { upsertChildProgressSnapshot: vi.fn().mockResolvedValue(undefined) };
    const progress = { alphabet: { a: true }, privateData: 'excluded from summary' };

    const first = await recordChildProgressSnapshot(client, 'kid1', progress, '2026-01-01T00:00:00.000Z');
    const second = await recordChildProgressSnapshot(client, 'kid1', progress, '2026-01-02T00:00:00.000Z');

    expect(first).toEqual({ lettersMastered: 1, numbersMastered: 0, totalTime: 0, achievements: 0 });
    expect(client.upsertChildProgressSnapshot.mock.calls[0][0]).toMatchObject({
      child_id: 'kid1',
      progress: first,
      recorded_at: '2026-01-01T00:00:00.000Z',
    });
    expect(client.upsertChildProgressSnapshot.mock.calls[0][0].progress_hash)
      .toBe(client.upsertChildProgressSnapshot.mock.calls[1][0].progress_hash);
    expect(JSON.stringify(client.upsertChildProgressSnapshot.mock.calls[0][0]))
      .not.toContain('privateData');
    expect(second).toEqual(first);
  });
});
