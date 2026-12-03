import { describe, expect, it, vi } from 'vitest';
import { RewardsStore } from './RewardsStore';
import { AvatarService } from './AvatarService';
import { GamificationService } from './GamificationService';

const giveStars = (childId, stars) => {
  const state = GamificationService.getState(childId);
  state.stars = stars;
  GamificationService.saveState(childId, state);
};

describe('RewardsStore', () => {
  it('purchases an avatar once, deducts stars once, and unlocks it in the selector', () => {
    giveStars('child-1', 1000);

    const result = RewardsStore.purchaseItem('child-1', 'lion');

    expect(result.success).toBe(true);
    expect(GamificationService.getState('child-1').stars).toBe(850);
    expect(RewardsStore.getPurchasedItems('child-1')).toContain('lion');
    expect(AvatarService.getUnlockedAvatars('child-1')).toContain('lion');
    expect(AvatarService.getAvailableAvatars('child-1').find(item => item.id === 'lion').unlocked).toBe(true);
  });

  it('does not unlock or select a premium avatar just because the child can afford it', () => {
    giveStars('child-5', 1000);

    expect(AvatarService.getAvailableAvatars('child-5').find(item => item.id === 'lion').unlocked).toBe(false);
    expect(AvatarService.setSelectedAvatar('child-5', 'lion')).toBe(false);
    expect(AvatarService.getSelectedAvatar('child-5')).toBe('default');
    expect(RewardsStore.isOwned('child-5', 'lion')).toBe(false);
  });

  it('reports an avatar unlock that could not be saved', () => {
    const saveState = vi.spyOn(GamificationService, 'saveState').mockReturnValue(false);
    try {
      expect(AvatarService.unlockAvatar('child-storage-failure', 'lion')).toEqual({
        success: false,
        reason: 'Could not save avatar unlock',
      });
    } finally {
      saveState.mockRestore();
    }
  });

  it('refuses duplicate purchases without charging again', () => {
    giveStars('child-2', 1000);
    RewardsStore.purchaseItem('child-2', 'lion');

    const duplicate = RewardsStore.purchaseItem('child-2', 'lion');

    expect(duplicate.success).toBe(false);
    expect(GamificationService.getState('child-2').stars).toBe(850);
  });

  it('refuses purchases when the child does not have enough stars', () => {
    giveStars('child-3', 10);

    const result = RewardsStore.purchaseItem('child-3', 'dragon');

    expect(result.success).toBe(false);
    expect(result.message).toBe('Not enough stars');
    expect(RewardsStore.getPurchasedItems('child-3')).not.toContain('dragon');
  });

  it('normalizes legacy avatar ids to the canonical catalog id', () => {
    giveStars('child-4', 500);

    expect(RewardsStore.purchaseItem('child-4', 'ghanaian').success).toBe(true);
    expect(RewardsStore.getPurchasedItems('child-4')).toContain('ghanaian-child');
    expect(AvatarService.getSelectedAvatar('child-4')).toBe('default');
  });

  it('does not allow purchases without an active child', () => {
    expect(RewardsStore.purchaseItem(null, 'lion')).toEqual({
      success: false,
      message: 'Choose a learner before shopping.',
    });
  });

  it('allows only owned themes to be applied', () => {
    giveStars('child-theme', 300);
    expect(RewardsStore.activateTheme('child-theme', 'ocean')).toBe(false);
    expect(RewardsStore.purchaseItem('child-theme', 'ocean').success).toBe(true);
    expect(RewardsStore.activateTheme('child-theme', 'ocean')).toBe(true);
    expect(RewardsStore.getActiveTheme('child-theme')).toBe('ocean');
    expect(RewardsStore.getActiveTheme('another-child')).toBeNull();
  });
});
