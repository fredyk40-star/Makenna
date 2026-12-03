import { beforeEach, describe, expect, it } from 'vitest';
import { AlphabetCoachSettingsService } from './AlphabetCoachSettingsService';
import { StorageService } from './StorageService';

describe('AlphabetCoachSettingsService', () => {
  beforeEach(() => {
    StorageService.remove('makenna_parent_alphabet_coach_settings_v1');
  });

  it('keeps microphone practice off until a parent opts in per child', () => {
    expect(AlphabetCoachSettingsService.getSettings('child-a')).toEqual({
      allowPronunciationPractice: false,
    });

    AlphabetCoachSettingsService.saveSettings('child-a', {
      allowPronunciationPractice: true,
    });

    expect(AlphabetCoachSettingsService.getSettings('child-a').allowPronunciationPractice).toBe(true);
    expect(AlphabetCoachSettingsService.getSettings('child-b').allowPronunciationPractice).toBe(false);
  });
});
