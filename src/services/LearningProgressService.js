import { ChildAccountService } from './ChildAccountService';
import { GamificationService } from './GamificationService';
import { LearningAnalytics } from './LearningAnalytics';
import { ALPHABET_PROGRESS_KEY } from './AlphabetProgressService';
import { NUMBERS_PROGRESS_KEY } from './NumbersProgressService';
import { notifyLearningProgressUpdated } from './LearningProgressEvents';

const completedCount = (progress) => (
  Array.isArray(progress?.completed) ? new Set(progress.completed.map(String)).size : 0
);

export class LearningProgressService {
  static getSummary(childId) {
    if (!childId) return { stars: 0, badges: 0, lessons: 0, minutes: 0 };

    const child = ChildAccountService.getChild(childId);
    const progress = child?.progress || {};
    const gamification = GamificationService.getState(childId);
    const trackedLessons = new Set(
      LearningAnalytics.getChildEvents(childId)
        .filter(event => event.type === 'lesson_complete')
        .map((event, index) => {
          const lessonId = event.data?.lessonId;
          if (lessonId != null) return `${event.data?.subject || ''}:${lessonId}`;
          return event.id || `${event.data?.subject || ''}:${event.timestamp || index}`;
        }),
    ).size;
    const curriculumLessons = completedCount(progress[ALPHABET_PROGRESS_KEY])
      + completedCount(progress[NUMBERS_PROGRESS_KEY]);
    const trackedSeconds = Math.max(0, Number(progress.learningTimeSeconds) || 0);
    const curriculumSeconds = Math.max(0, Number(progress[ALPHABET_PROGRESS_KEY]?.totalTime) || 0)
      + Math.max(0, Number(progress[NUMBERS_PROGRESS_KEY]?.totalTime) || 0);

    return {
      stars: Math.max(0, Number(gamification.stars) || 0),
      badges: Array.isArray(gamification.badges) ? gamification.badges.length : 0,
      lessons: Math.max(trackedLessons, curriculumLessons),
      minutes: Math.floor(Math.max(trackedSeconds, curriculumSeconds) / 60),
    };
  }

  static recordLearningSeconds(childId, seconds) {
    const amount = Math.floor(Number(seconds) || 0);
    if (!childId || amount < 1) return false;

    const child = ChildAccountService.getChild(childId);
    if (!child) return false;

    const legacyCurriculumSeconds = Math.max(
      0,
      Number(child.progress?.[ALPHABET_PROGRESS_KEY]?.totalTime) || 0,
    ) + Math.max(
      0,
      Number(child.progress?.[NUMBERS_PROGRESS_KEY]?.totalTime) || 0,
    );
    const progress = {
      ...(child.progress || {}),
      learningTimeSeconds: Math.max(
        0,
        Number(child.progress?.learningTimeSeconds) || 0,
        legacyCurriculumSeconds,
      ) + amount,
    };
    const updated = ChildAccountService.updateChild(childId, { progress });
    if (!updated) {
      console.warn('Learning time could not be saved for the active learner.');
      return false;
    }

    notifyLearningProgressUpdated(childId);
    return true;
  }
}

export default LearningProgressService;
