import { useState, useEffect } from 'react';

export const usePWADetection = () => {
  const [platform, setPlatform] = useState('unknown');
  const [isInstalled, setIsInstalled] = useState(false);
  const [canInstall, setCanInstall] = useState(false);
  const [showGuidance, setShowGuidance] = useState(false);

  useEffect(() => {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const detectedPlatform = /iPad|iPhone|iPod/.test(userAgent) && !window.MSStream
      ? 'ios'
      : /android/i.test(userAgent)
        ? 'android'
        : !/mobile/i.test(userAgent)
          ? 'desktop'
          : 'unknown';
    const installed = Boolean(
      window.navigator.standalone
      || window.matchMedia('(display-mode: standalone)').matches
      || document.referrer.includes('webapk')
      || document.referrer.includes('android')
    );
    const canPrompt = 'onbeforeinstallprompt' in window;
    const isSecure = window.location.protocol === 'https:' || window.location.hostname === 'localhost';
    const hasServiceWorker = 'serviceWorker' in navigator;

    setPlatform(detectedPlatform);
    setIsInstalled(installed);
    setCanInstall(canPrompt && isSecure && hasServiceWorker && !installed);
  }, []);

  const getPlatformName = () => {
    switch (platform) {
      case 'ios': return 'iPhone/iPad';
      case 'android': return 'Android';
      case 'desktop': return 'Desktop';
      default: return 'Mobile Device';
    }
  };

  const getPlatformIcon = () => {
    switch (platform) {
      case 'ios': return '🍏';
      case 'android': return '🤖';
      case 'desktop': return '💻';
      default: return '📱';
    }
  };

  return {
    platform,
    isInstalled,
    canInstall,
    showGuidance,
    setShowGuidance,
    getPlatformName,
    getPlatformIcon
  };
};