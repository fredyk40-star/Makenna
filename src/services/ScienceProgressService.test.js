import { beforeEach, describe, expect, it } from 'vitest';
import { ScienceProgressService } from './ScienceProgressService';

beforeEach(() => {
  localStorage.clear();
});

describe('ScienceProgressService', () => {
  it('saves completed activities and facts per child without duplicates', () => {
    const fact = { id: 'plant-fact', text: 'Roots take in water.' };
    expect(ScienceProgressService.completeActivity('child-1', 'parts-of-a-plant', fact)).toBe(true);
    expect(ScienceProgressService.completeActivity('child-1', 'parts-of-a-plant', fact)).toBe(true);
    expect(ScienceProgressService.completeActivity('child-2', 'water-cycle', {
      id: 'water-fact',
      text: 'Water moves in a cycle.',
    })).toBe(true);

    expect(ScienceProgressService.getProgress('child-1')).toEqual({
      completedActivities: ['parts-of-a-plant'],
      facts: [fact],
    });
    expect(ScienceProgressService.getProgress('child-2').completedActivities).toEqual(['water-cycle']);
  });

  it('rejects unknown activities and normalizes malformed stored progress', () => {
    expect(ScienceProgressService.completeActivity('child-1', 'missing', null)).toBe(false);
    localStorage.setItem('makenna_science_lab_progress_v1', JSON.stringify({
      'child-1': {
        completedActivities: ['water-cycle', 'unknown', 'water-cycle'],
        facts: ['bad', { id: 'fact', text: 'A fact' }],
      },
    }));

    expect(ScienceProgressService.getProgress('child-1')).toEqual({
      completedActivities: ['water-cycle'],
      facts: [{ id: 'fact', text: 'A fact' }],
    });
    expect(ScienceProgressService.getProgress(null)).toEqual({ completedActivities: [], facts: [] });
  });
});
