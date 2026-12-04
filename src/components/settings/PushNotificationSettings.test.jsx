import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  activeChild: { childId: 'kid12345678' },
  isSupported: vi.fn(),
  isInstalled: vi.fn(),
  getStatus: vi.fn(),
  getDefaultPreferences: vi.fn(),
  enable: vi.fn(),
  disable: vi.fn(),
  updatePreferences: vi.fn(),
}));

vi.mock('../../context/useChildAccount', () => ({
  useChildAccount: () => ({ activeChild: mocks.activeChild }),
}));

vi.mock('../../services/PushNotificationService', () => ({
  PushNotificationService: {
    isSupported: (...args) => mocks.isSupported(...args),
    isInstalled: (...args) => mocks.isInstalled(...args),
    getStatus: (...args) => mocks.getStatus(...args),
    getDefaultPreferences: (...args) => mocks.getDefaultPreferences(...args),
    enable: (...args) => mocks.enable(...args),
    disable: (...args) => mocks.disable(...args),
    updatePreferences: (...args) => mocks.updatePreferences(...args),
  },
}));

const PushNotificationSettings = (await import('./PushNotificationSettings')).default;

describe('PushNotificationSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('Notification', { permission: 'granted' });
    mocks.activeChild = { childId: 'kid12345678' };
    mocks.isSupported.mockReturnValue(true);
    mocks.isInstalled.mockReturnValue(false);
    mocks.getDefaultPreferences.mockReturnValue({
      videos: true,
      milestones: true,
      updates: true,
      reminders: false,
    });
    mocks.getStatus.mockResolvedValue({
      supported: true,
      installed: false,
      permission: 'default',
      subscribed: false,
      preferences: {
        videos: true,
        milestones: true,
        updates: true,
        reminders: false,
      },
    });
    mocks.enable.mockResolvedValue({});
  });

  it('does not request permission until the user chooses to enable push', async () => {
    render(<PushNotificationSettings />);

    await screen.findByRole('button', { name: 'Enable notifications' });
    expect(mocks.getStatus).toHaveBeenCalledWith('kid12345678');
    expect(mocks.enable).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Enable notifications' }));
    await waitFor(() => expect(mocks.enable).toHaveBeenCalledWith(
      'kid12345678',
      expect.objectContaining({ reminders: false }),
    ));
    expect(await screen.findByText('Notifications are enabled on this device.')).toBeInTheDocument();
  });
});
