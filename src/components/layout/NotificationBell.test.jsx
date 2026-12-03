import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationBellService } from '../../services/NotificationBellService';

vi.mock('../../context/useChildAccount', () => ({
  useChildAccount: () => ({ activeChild: { childId: 'kid-1' } }),
}));

const NotificationBell = (await import('./NotificationBell')).default;

describe('NotificationBell', () => {
  beforeEach(() => {
    localStorage.clear();
    NotificationBellService.addNotification('kid-1', { id: 'first', title: 'First alert', message: 'For child one' });
    NotificationBellService.addNotification('kid-1', { id: 'second', title: 'Second alert', message: 'Also for child one' });
    NotificationBellService.addNotification('kid-2', { id: 'second', title: 'Second alert', message: 'For child two' });
  });

  it('keeps notification actions scoped to the visible child account', () => {
    render(<NotificationBell />);
    localStorage.setItem('makenna_current_user_id', JSON.stringify('kid-2'));

    fireEvent.click(screen.getByRole('button', { name: /notifications, 2 unread/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Mark First alert as read' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete Second alert' }));

    expect(NotificationBellService.getNotifications('kid-1')).toEqual([
      expect.objectContaining({ id: 'first', read: true }),
    ]);
    expect(NotificationBellService.getNotifications('kid-2')).toEqual([
      expect.objectContaining({ id: 'second', read: false }),
    ]);
  });

  it('closes on Escape and returns focus to the bell button', async () => {
    render(<NotificationBell />);
    const trigger = screen.getByRole('button', { name: /notifications, 2 unread/i });
    fireEvent.click(trigger);

    expect(screen.getByRole('heading', { name: 'Notifications' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Notifications' })).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});
