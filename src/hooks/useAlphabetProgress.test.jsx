import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

vi.mock('../context/ChildAccountContext', () => ({
  useChildAccount: vi.fn(),
}));

import { useChildAccount } from '../context/ChildAccountContext';
import { ChildAccountService } from '../services/ChildAccountService';
import { useAlphabetProgress } from './useAlphabetProgress';

describe('useAlphabetProgress', () => {
  let updateChild;

  beforeEach(() => {
    updateChild = vi.fn();
    useChildAccount.mockReturnValue({
      activeChild: { childId: 'kid00000001', progress: {} },
      childId: 'kid00000001',
      updateChild,
    });
    vi.spyOn(ChildAccountService, 'getChild').mockReturnValue({
      childId: 'kid00000001',
      progress: {},
    });
    vi.spyOn(ChildAccountService, 'getActiveChildId').mockReturnValue('kid00000001');
  });

  it('writes alphabet progress through the canonical child update path', () => {
    const { result } = renderHook(() => useAlphabetProgress());

    act(() => {
      result.current.markSkill('a', 'word-with-sound', { accuracy: 90 });
    });

    expect(updateChild).toHaveBeenCalledWith(expect.objectContaining({
      progress: expect.objectContaining({
        alphabet_progress: expect.objectContaining({
          skills: expect.objectContaining({
            a: expect.objectContaining({
              wordWithSound: expect.objectContaining({ completed: true, accuracy: 90 }),
            }),
          }),
        }),
      }),
    }));
    expect(result.current.isSkillComplete('a', 'wordWithSound')).toBe(true);
  });

  it('does not count an unsuccessful attempt as a completed skill', () => {
    const { result } = renderHook(() => useAlphabetProgress());

    act(() => {
      result.current.markSkill('a', 'sound', { completed: false, accuracy: 0 });
    });

    expect(result.current.progress.skills.a.sound).toEqual(expect.objectContaining({
      completed: false,
      attempts: 1,
    }));
    expect(result.current.isSkillComplete('a', 'sound')).toBe(false);
  });

  it('saves example activity separately from mastery skills', () => {
    const { result } = renderHook(() => useAlphabetProgress());

    act(() => {
      result.current.markExampleAction('a', 'Apple', 'viewed');
      result.current.markExampleAction('a', 'Apple', 'pronunciationAttempt');
    });

    expect(result.current.progress.examples.a.apple).toEqual(expect.objectContaining({
      viewed: true,
      pronunciationAttempts: 1,
    }));
    expect(result.current.isLetterMastered('a')).toBe(false);
  });
});
