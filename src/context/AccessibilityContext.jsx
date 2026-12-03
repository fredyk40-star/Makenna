import { useCallback, useEffect, useMemo, useState } from 'react';
import AccessibilityService from '../services/AccessibilityService';
import { AccessibilityContext } from './useAccessibility';

export const AccessibilityProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => AccessibilityService.init());

  useEffect(() => AccessibilityService.subscribe(next => setSettings({ ...next })), []);

  const updateSettings = useCallback((updates) => {
    setSettings({ ...AccessibilityService.updateSettings(updates) });
  }, []);

  const value = useMemo(() => ({
    ...settings,
    settings,
    updateSettings,
    resetAccessibility: () => setSettings({ ...AccessibilityService.reset() }),
  }), [settings, updateSettings]);

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
};
