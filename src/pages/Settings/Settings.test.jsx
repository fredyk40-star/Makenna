import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Settings from './Settings';

vi.mock('../../context/useTheme', () => ({
  useTheme: () => ({
    theme: 'light',
    toggleTheme: vi.fn(),
    setThemeMode: vi.fn(),
  }),
}));

vi.mock('../../context/useI18n', () => ({
  useI18n: () => ({
    locale: 'en',
    changeLanguage: vi.fn(),
  }),
}));

vi.mock('../../components/audio/AudioSettings', () => ({
  default: () => <div data-testid="audio-settings">Audio settings</div>,
}));

vi.mock('../../components/settings/PushNotificationSettings', () => ({
  default: () => <section data-testid="push-settings">Push notifications</section>,
}));

vi.mock('../../components/accessibility/AccessibilitySettings', () => ({
  default: () => <div data-testid="accessibility-settings">Accessibility</div>,
}));

vi.mock('../../components/parent/ParentSettingsPanel', () => ({
  default: () => <div data-testid="parent-settings">Parent settings</div>,
}));

describe('Settings page', () => {
  it('shows push notification controls near the top of Settings', () => {
    render(<Settings />);
    const notifications = screen.getByTestId('push-settings');
    const audio = screen.getByTestId('audio-settings');

    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(notifications).toBeInTheDocument();
    expect(notifications.compareDocumentPosition(audio) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
