/**
 * Avatar Service - Avatar selection and management system.
 * Catalog data lives in rewardCatalog.js so the store and selector agree.
 */
import { StorageService } from './StorageService';
import { GamificationService } from './GamificationService';
import { REWARD_CATALOG, resolveAvatarId } from '../data/rewardCatalog';

const AVATAR_STORAGE_KEY = 'makenna_selected_avatar';

export const AVATAR_DEFINITIONS = REWARD_CATALOG.avatars;

export class AvatarService {
  static getAllAvatars() {
    return AVATAR_DEFINITIONS;
  }

  static getUnlockedAvatars(childId) {
    if (!childId) {
      return AVATAR_DEFINITIONS.filter((avatar) => avatar.unlocked).map((avatar) => avatar.id);
    }

    const state = GamificationService.getState(childId);
    const purchased = new Set(
      (Array.isArray(state?.unlockedAvatars) ? state.unlockedAvatars : []).map(resolveAvatarId),
    );

    return AVATAR_DEFINITIONS
      .filter((avatar) => avatar.unlocked || purchased.has(avatar.id)
        || avatar.legacyIds?.some((id) => purchased.has(resolveAvatarId(id))))
      .map(avatar => avatar.id);
  }

  static getSelectedAvatar(childId) {
    if (!childId) return AVATAR_DEFINITIONS[0].id;
    const allAvatars = StorageService.get(AVATAR_STORAGE_KEY, {});
    const selected = resolveAvatarId(allAvatars?.[childId]);
    return this.getUnlockedAvatars(childId).includes(selected)
      ? selected
      : AVATAR_DEFINITIONS[0].id;
  }

  static setSelectedAvatar(childId, avatarId) {
    if (!childId || !avatarId) return false;
    const resolvedId = resolveAvatarId(avatarId);
    if (!this.getUnlockedAvatars(childId).includes(resolvedId)) return false;
    const stored = StorageService.get(AVATAR_STORAGE_KEY, {});
    const allAvatars = stored && typeof stored === 'object' && !Array.isArray(stored)
      ? stored
      : {};
    allAvatars[childId] = resolvedId;
    return StorageService.set(AVATAR_STORAGE_KEY, allAvatars);
  }

  static getAvailableAvatars(childId) {
    if (!childId) {
      return AVATAR_DEFINITIONS.map((avatar) => ({ ...avatar, unlocked: !!avatar.unlocked }));
    }
    const state = GamificationService.getState(childId);
    const purchased = new Set(
      (Array.isArray(state?.unlockedAvatars) ? state.unlockedAvatars : []).map(resolveAvatarId),
    );

    return AVATAR_DEFINITIONS.map(avatar => ({
      ...avatar,
      unlocked: !!(
        avatar.unlocked
        || purchased.has(avatar.id)
        || avatar.legacyIds?.some((id) => purchased.has(resolveAvatarId(id)))
      ),
    }));
  }

  /**
   * Record an avatar purchase. Currency is deducted by RewardsStore only.
   */
  static unlockAvatar(childId, avatarId) {
    if (!childId) return { success: false, reason: 'No child selected' };

    const resolvedId = resolveAvatarId(avatarId);
    const avatar = AVATAR_DEFINITIONS.find(entry => entry.id === resolvedId);
    if (!avatar) return { success: false, reason: 'Invalid avatar' };

    const state = GamificationService.getState(childId);
    const unlocked = Array.isArray(state.unlockedAvatars) ? state.unlockedAvatars : [];

    if (!unlocked.includes(resolvedId)) {
      state.unlockedAvatars = [...unlocked, resolvedId];
      if (!GamificationService.saveState(childId, state)) {
        return { success: false, reason: 'Could not save avatar unlock' };
      }
    }

    return { success: true, id: resolvedId };
  }

  static getAvatarById(avatarId) {
    const resolvedId = resolveAvatarId(avatarId);
    return AVATAR_DEFINITIONS.find(avatar => avatar.id === resolvedId) || AVATAR_DEFINITIONS[0];
  }
}
