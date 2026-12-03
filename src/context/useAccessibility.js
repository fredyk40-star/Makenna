import { createContext, useContext } from 'react';
import { DEFAULT_ACCESSIBILITY_SETTINGS } from '../services/AccessibilityService';

export const AccessibilityContext = createContext(DEFAULT_ACCESSIBILITY_SETTINGS);

export const useAccessibility = () => useContext(AccessibilityContext);
