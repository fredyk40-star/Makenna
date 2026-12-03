import { beforeEach, describe, expect, it } from 'vitest';
import { GhanaProgressService } from './GhanaProgressService';

beforeEach(() => {
  localStorage.clear();
});

describe('GhanaProgressService', () => {
  it('tracks viewed regions separately for each child and ignores duplicate views', () => {
    expect(GhanaProgressService.markViewed('child-1', 'ashanti')).toBe(true);
    expect(GhanaProgressService.markViewed('child-1', 'ashanti')).toBe(true);
    expect(GhanaProgressService.markViewed('child-2', 'volta')).toBe(true);

    expect(GhanaProgressService.getProgress('child-1').viewedRegions).toEqual(['ashanti']);
    expect(GhanaProgressService.getProgress('child-2').viewedRegions).toEqual(['volta']);
  });

  it('rejects unknown regions and safely reads malformed progress', () => {
    expect(GhanaProgressService.markViewed('child-1', 'not-a-region')).toBe(false);
    localStorage.setItem('makenna_ghana_explorer_progress_v1', JSON.stringify({
      'child-1': { viewedRegions: ['ashanti', 'unknown', 'ashanti'] },
    }));

    expect(GhanaProgressService.getProgress('child-1').viewedRegions).toEqual(['ashanti']);
    expect(GhanaProgressService.getProgress(null).viewedRegions).toEqual([]);
  });
});
