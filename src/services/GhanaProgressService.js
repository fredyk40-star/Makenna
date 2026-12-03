import { GHANA_REGIONS_DATA } from '../data/ghanaData';
import { StorageService } from './StorageService';

const PROGRESS_KEY = 'makenna_ghana_explorer_progress_v1';

const readAll = () => {
  const data = StorageService.get(PROGRESS_KEY, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
};

export class GhanaProgressService {
  static getProgress(childId) {
    if (!childId) return { viewedRegions: [] };
    const stored = readAll()[childId]?.viewedRegions;
    const validRegions = new Set(Object.keys(GHANA_REGIONS_DATA));
    return {
      viewedRegions: Array.isArray(stored)
        ? [...new Set(stored.filter((regionId) => validRegions.has(regionId)))]
        : [],
    };
  }

  static markViewed(childId, regionId) {
    if (!childId || !Object.prototype.hasOwnProperty.call(GHANA_REGIONS_DATA, regionId)) return false;
    const all = readAll();
    const viewedRegions = this.getProgress(childId).viewedRegions;
    if (viewedRegions.includes(regionId)) return true;
    all[childId] = { viewedRegions: [...viewedRegions, regionId] };
    return StorageService.set(PROGRESS_KEY, all);
  }
}

export default GhanaProgressService;
