import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useChildAccount } from '../../context/useChildAccount';
import { LearningProgressService } from '../../services/LearningProgressService';

const LEARNING_ROUTE_PREFIXES = [
  '/mission', '/learn', '/games', '/videos', '/tutor', '/alphabet', '/numbers',
  '/animal-safari', '/music', '/reading', '/stories', '/bible-time', '/maths',
  '/shapes', '/colours', '/science-lab', '/ghana-explorer', '/drawing',
  '/ghana-languages', '/camera-hunt', '/revision',
];

const isLearningRoute = (pathname) => LEARNING_ROUTE_PREFIXES.some(path => (
  pathname === path || pathname.startsWith(`${path}/`)
));

const LearningTimeTracker = () => {
  const { activeChild } = useChildAccount();
  const { pathname } = useLocation();

  useEffect(() => {
    const childId = activeChild?.childId;
    if (!childId || !isLearningRoute(pathname)) return undefined;

    let lastTick = Date.now();
    let pendingSeconds = 0;
    let wasVisible = !document.hidden;

    const flush = () => {
      const seconds = Math.floor(pendingSeconds);
      if (seconds < 1) return;
      if (LearningProgressService.recordLearningSeconds(childId, seconds)) {
        pendingSeconds -= seconds;
      }
    };

    const tick = () => {
      const now = Date.now();
      if (wasVisible) pendingSeconds += (now - lastTick) / 1000;
      lastTick = now;
      wasVisible = !document.hidden;
      if (pendingSeconds >= 60) flush();
    };

    const handleVisibilityChange = () => {
      tick();
      if (document.hidden) flush();
    };
    const handlePageHide = () => {
      tick();
      flush();
    };
    const intervalId = window.setInterval(tick, 15_000);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      tick();
      flush();
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [activeChild?.childId, pathname]);

  return null;
};

export default LearningTimeTracker;
