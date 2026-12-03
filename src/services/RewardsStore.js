/**
 * Rewards Store Service - one catalog, one currency (stars).
 */
import { StorageService } from './StorageService';
import { AvatarService } from './AvatarService';
import { GamificationService } from './GamificationService';
import { getAllRewards, findReward, resolveAvatarId } from '../data/rewardCatalog';

const REWARDS_KEY = 'makenna_rewards_store';
const ACTIVE_THEME_KEY = 'makenna_active_reward_theme';

export class RewardsStore {
  static getAllRewards() {
    return getAllRewards();
  }

  static getPurchasedItems(childId) {
    if (!childId) return [];
    const purchased = StorageService.get(`${REWARDS_KEY}_${childId}`, []);
    return Array.isArray(purchased)
      ? [...new Set(purchased.map(resolveAvatarId).filter(Boolean))]
      : [];
  }

  static isOwned(childId, itemId) {
    const reward = findReward(itemId);
    if (!childId || !reward) return false;
    if (reward.type === 'avatar' && reward.unlocked) return true;

    return this.getPurchasedItems(childId).includes(reward.id)
      || (reward.type === 'avatar' && AvatarService.getUnlockedAvatars(childId).includes(reward.id));
  }

  static purchaseItem(childId, itemId) {
    if (!childId) return { success: false, message: 'Choose a learner before shopping.' };
    const reward = findReward(itemId);
    if (!reward) return { success: false, message: 'Item not found' };

    const itemIdCanonical = resolveAvatarId(itemId);
    const purchases = this.getPurchasedItems(childId);
    if (this.isOwned(childId, itemIdCanonical) || purchases.includes(itemIdCanonical)) {
      return { success: false, message: 'You already own this item' };
    }

    const gamState = GamificationService.getState(childId);
    const stars = gamState.stars || 0;
    if (stars < reward.price) {
      return { success: false, message: 'Not enough stars' };
    }

    const nextGamState = {
      ...gamState,
      stars: stars - reward.price,
    };
    if (reward.type === 'avatar') {
      const unlockedAvatars = Array.isArray(gamState.unlockedAvatars)
        ? gamState.unlockedAvatars.map(resolveAvatarId)
        : [];
      nextGamState.unlockedAvatars = [
        ...new Set([...unlockedAvatars, itemIdCanonical]),
      ];
    }

    if (!GamificationService.saveState(childId, nextGamState)) {
      return { success: false, message: 'Could not save this purchase. Your stars were not spent.' };
    }

    const savedPurchases = StorageService.set(
      `${REWARDS_KEY}_${childId}`,
      [...purchases, itemIdCanonical],
    );
    if (!savedPurchases) {
      const rolledBack = GamificationService.saveState(childId, gamState);
      if (!rolledBack) {
        console.error('Reward purchase rollback failed for child:', childId);
      }
      return {
        success: false,
        message: rolledBack
          ? 'Could not save this purchase. Your stars were returned.'
          : 'Could not confirm this purchase. Please ask a grown-up to check your stars.',
      };
    }

    return { success: true, message: 'Purchase successful!', item: reward };
  }

  static getActiveTheme(childId) {
    if (!childId) return null;
    const themeId = StorageService.get(`${ACTIVE_THEME_KEY}_${childId}`, null);
    const reward = findReward(themeId);
    return reward?.type === 'theme' && this.getPurchasedItems(childId).includes(reward.id)
      ? reward.id
      : null;
  }

  static activateTheme(childId, themeId) {
    if (!childId) return false;
    const reward = findReward(themeId);
    if (reward?.type !== 'theme' || !this.getPurchasedItems(childId).includes(reward.id)) {
      return false;
    }
    const saved = StorageService.set(`${ACTIVE_THEME_KEY}_${childId}`, reward.id);
    if (saved && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('makenna-reward-theme-change'));
    }
    return saved;
  }

  static findReward(itemId) {
    return findReward(itemId);
  }

  static getSummary(childId) {
    const gamState = GamificationService.getState(childId);
    const purchases = this.getPurchasedItems(childId);

    return {
      stars: gamState.stars || 0,
      coins: gamState.coins || 0,
      totalPurchased: purchases.length,
      categories: Object.keys(getAllRewards()),
    };
  }
}
