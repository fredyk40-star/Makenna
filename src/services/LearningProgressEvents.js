export const LEARNING_PROGRESS_UPDATED_EVENT = 'makenna-learning-progress-updated';

export const notifyLearningProgressUpdated = (childId) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new window.CustomEvent(LEARNING_PROGRESS_UPDATED_EVENT, {
    detail: { childId },
  }));
};
