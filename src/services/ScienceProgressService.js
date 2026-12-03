import { SCIENCE_DATA } from '../data/scienceData';
import { StorageService } from './StorageService';

const PROGRESS_KEY = 'makenna_science_lab_progress_v1';
const ACTIVITY_IDS = new Set(SCIENCE_DATA.filter((activity) => activity.status !== 'coming-soon').map(({ id }) => id));

const readAll = () => {
  const data = StorageService.get(PROGRESS_KEY, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
};

const normalize = (record = {}) => ({
  completedActivities: Array.isArray(record.completedActivities)
    ? [...new Set(record.completedActivities.filter((id) => ACTIVITY_IDS.has(id)))]
    : [],
  facts: Array.isArray(record.facts)
    ? record.facts.filter((fact) => (
      fact && typeof fact.id === 'string' && typeof fact.text === 'string'
    ))
    : [],
});

export class ScienceProgressService {
  static getProgress(childId) {
    if (!childId) return { completedActivities: [], facts: [] };
    return normalize(readAll()[childId]);
  }

  static completeActivity(childId, activityId, fact) {
    if (!childId || !ACTIVITY_IDS.has(activityId)) return false;
    const all = readAll();
    const progress = normalize(all[childId]);
    if (!progress.completedActivities.includes(activityId)) {
      progress.completedActivities.push(activityId);
    }
    if (fact?.id && typeof fact.text === 'string' && !progress.facts.some(({ id }) => id === fact.id)) {
      progress.facts.push({ id: fact.id, text: fact.text });
    }
    all[childId] = progress;
    return StorageService.set(PROGRESS_KEY, all);
  }
}

export default ScienceProgressService;
