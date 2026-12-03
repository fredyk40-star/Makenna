import { createHash, randomUUID } from 'node:crypto';

export function summarizeChildProgress(progress = {}) {
  const record = progress && typeof progress === 'object' && !Array.isArray(progress) ? progress : {};
  const alphabet = record.alphabet || record.alphabet_progress?.skills || record.alphabet_progress?.completed || {};
  const numbers = record.numbers || record.numbers_progress?.skills || record.numbers_progress?.completed || {};
  const achievements = record.achievements || {};
  return {
    lettersMastered: Array.isArray(alphabet) ? alphabet.length : Object.keys(alphabet).length,
    numbersMastered: Array.isArray(numbers) ? numbers.length : Object.keys(numbers).length,
    totalTime: Number.isFinite(Number(record.totalTime)) ? Number(record.totalTime) : 0,
    achievements: Array.isArray(achievements) ? achievements.length : Object.keys(achievements).length,
  };
}

export async function recordChildProgressSnapshot(client, childId, progress, recordedAt = new Date().toISOString()) {
  const summary = summarizeChildProgress(progress);
  const progressHash = createHash('sha256').update(JSON.stringify(summary)).digest('hex');
  await client.upsertChildProgressSnapshot({
    id: randomUUID(),
    child_id: childId,
    progress_hash: progressHash,
    progress: summary,
    recorded_at: recordedAt,
  });
  return summary;
}
