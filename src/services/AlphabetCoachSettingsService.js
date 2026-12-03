import { StorageService } from './StorageService';

const SETTINGS_KEY = 'makenna_parent_alphabet_coach_settings_v1';

const readSettings = () => {
  const value = StorageService.get(SETTINGS_KEY, {});
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
};

export class AlphabetCoachSettingsService {
  static getSettings(childId) {
    if (!childId) return { allowPronunciationPractice: false };
    const childSettings = readSettings()[childId];
    return {
      allowPronunciationPractice: childSettings?.allowPronunciationPractice === true,
    };
  }

  static saveSettings(childId, settings = {}) {
    if (!childId) return null;
    const allSettings = readSettings();
    const next = {
      allowPronunciationPractice: settings.allowPronunciationPractice === true,
      updatedAt: new Date().toISOString(),
    };
    allSettings[childId] = next;
    if (!StorageService.set(SETTINGS_KEY, allSettings)) return null;
    return this.getSettings(childId);
  }
}

export default AlphabetCoachSettingsService;
