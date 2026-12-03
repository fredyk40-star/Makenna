import { describe, expect, it } from 'vitest';
import DailyMissionService, { REWARD_STARS } from './DailyMissionService';
import { AnalyticsService } from './AnalyticsService';
import { GamificationService } from './GamificationService';
import { StorageService } from './StorageService';

const childId = 'mission-child';
const date = '2026-11-27';

describe('DailyMissionService', () => {
  it('builds a stable four-activity mission with real routes', () => {
    const first = DailyMissionService.getMission(childId, date);
    const second = DailyMissionService.getMission(childId, date);

    expect(first.steps.map(step => step.id)).toEqual(['review', 'lesson', 'practice', 'game', 'reward']);
    expect(DailyMissionService.getSummary(childId, date).total).toBe(4);
    expect(first.steps.find(step => step.id === 'practice')).toMatchObject({
      subject: 'Alphabet',
      path: expect.stringMatching(/^\/alphabet\/trace\/[a-z]$/),
    });
    expect(second.steps).toEqual(first.steps);
    expect(first.steps.filter(step => step.id !== 'reward').every(step => step.path?.startsWith('/'))).toBe(true);
  });

  it('cannot claim the reward before finishing the learning steps', () => {
    const result = DailyMissionService.claimReward(childId, date);
    expect(result.success).toBe(false);
  });

  it('awards the reward once and keeps the streak', () => {
    ['review', 'lesson', 'practice', 'game'].forEach(step => (
      DailyMissionService.completeStep(childId, step, date)
    ));

    const summary = DailyMissionService.getSummary(childId, date);
    expect(summary.percent).toBe(100);
    expect(summary.canClaim).toBe(true);

    const before = GamificationService.getState(childId).stars;
    const claim = DailyMissionService.claimReward(childId, date);

    expect(claim.success).toBe(true);
    expect(claim.streak).toBe(1);
    expect(GamificationService.getState(childId).stars).toBe(before + REWARD_STARS);
    expect(DailyMissionService.claimReward(childId, date).success).toBe(false);
    expect(DailyMissionService.getStreak(childId, date)).toBe(1);
    expect(DailyMissionService.getStreak(childId, '2026-12-10')).toBe(0);
  });

  it('records an activity only for a matching subject', () => {
    const otherDate = '2026-11-26';
    const mission = DailyMissionService.getMission('other-child', otherDate);
    const lessonSubject = mission.steps.find(step => step.id === 'lesson').subject;

    const matched = DailyMissionService.recordActivity('other-child', {
      subject: lessonSubject, type: 'lesson', date: otherDate,
    });
    expect(matched.success).toBe(true);

    const unmatched = DailyMissionService.recordActivity('other-child', {
      subject: 'Not A Subject', type: 'lesson', date: otherDate,
    });
    expect(unmatched.success).toBe(false);
  });

  it('marks matching lesson and game steps from real analytics events', () => {
    const childId = 'tracked-child';
    StorageService.set('makenna_active_child_id', childId);
    const mission = DailyMissionService.getMission(childId);
    const subject = mission.steps.find(step => step.id === 'lesson').subject.toLowerCase();

    AnalyticsService.track('lesson_complete', { subject, score: 100 });
    const practiceSubject = mission.steps.find(step => step.id === 'practice').subject.toLowerCase();
    AnalyticsService.track('practice_complete', { subject: practiceSubject, lessonId: 'practice-id' });
    AnalyticsService.track('game_complete', { subject, score: 100 });

    expect(DailyMissionService.getMission(childId).completed)
      .toEqual(expect.arrayContaining(['lesson', 'practice', 'game']));
  });

  it('uses a matching review destination for a weak non-alphabet subject', () => {
    const otherDate = '2026-11-25';
    StorageService.set('makenna_analytics_events', [{
      childId: 'maths-child',
      type: 'lesson_complete',
      timestamp: `${otherDate}T12:00:00.000Z`,
      data: { subject: 'Maths', score: 40 },
    }]);

    const mission = DailyMissionService.getMission('maths-child', otherDate);
    expect(mission.steps.find(step => step.id === 'review').path).toBe('/maths');
  });

  it('recovers when the saved mission store has an invalid shape', () => {
    const otherDate = '2026-11-24';
    StorageService.set('makenna_daily_missions', 'not-a-mission-map');

    const mission = DailyMissionService.getMission('recovery-child', otherDate);
    expect(mission.steps.map(step => step.id)).toEqual(['review', 'lesson', 'practice', 'game', 'reward']);
    expect(mission.completed).toEqual([]);
  });

  it('adds tracing to an existing mission without resetting earned progress', () => {
    const oldMissionDate = '2026-11-22';
    const oldMission = {
      date: oldMissionDate,
      steps: [
        { id: 'review', subject: 'Alphabet', path: '/alphabet' },
        { id: 'lesson', subject: 'Alphabet', path: '/alphabet' },
        { id: 'game', subject: 'Alphabet', path: '/games/alphabet/letter-hunt' },
        { id: 'reward', subject: 'Reward', path: null },
      ],
      completed: ['review', 'lesson'],
      rewardClaimed: false,
    };
    StorageService.set('makenna_daily_missions', {
      'migration-child': { [oldMissionDate]: oldMission },
    });

    const mission = DailyMissionService.getMission('migration-child', oldMissionDate);
    expect(mission.steps.map(step => step.id))
      .toEqual(['review', 'lesson', 'practice', 'game', 'reward']);
    expect(mission.completed).toEqual(['review', 'lesson']);
  });

  it('does not reopen a mission whose reward was already claimed during migration', () => {
    const oldMissionDate = '2026-11-21';
    const oldMission = {
      date: oldMissionDate,
      steps: [
        { id: 'review', subject: 'Alphabet', path: '/alphabet' },
        { id: 'lesson', subject: 'Alphabet', path: '/alphabet' },
        { id: 'game', subject: 'Alphabet', path: '/games/alphabet/letter-hunt' },
        { id: 'reward', subject: 'Reward', path: null },
      ],
      completed: ['review', 'lesson', 'game', 'reward'],
      rewardClaimed: true,
    };
    StorageService.set('makenna_daily_missions', {
      'claimed-child': { [oldMissionDate]: oldMission },
    });

    const summary = DailyMissionService.getSummary('claimed-child', oldMissionDate);
    expect(summary.completed).toBe(4);
    expect(summary.rewardClaimed).toBe(true);
    expect(summary.canClaim).toBe(false);
  });

  it('notifies the home summary when mission progress changes', () => {
    const otherDate = '2026-11-23';
    let updateCount = 0;
    const onUpdate = () => { updateCount += 1; };
    window.addEventListener('daily-mission-updated', onUpdate);

    try {
      DailyMissionService.completeStep('updates-child', 'review', otherDate);
      expect(updateCount).toBeGreaterThan(0);
    } finally {
      window.removeEventListener('daily-mission-updated', onUpdate);
    }
  });
});
