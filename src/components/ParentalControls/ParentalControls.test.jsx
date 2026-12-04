import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ParentalControls from './ParentalControls';

const mocks = vi.hoisted(() => ({
  updateSettings: vi.fn(),
  getActiveChildId: vi.fn(() => 'child-1'),
}));

vi.mock('../../services/ParentZoneService', () => ({
  ParentZoneService: { updateSettings: mocks.updateSettings },
}));

vi.mock('../../services/ChildAccountService', () => ({
  ChildAccountService: { getActiveChildId: mocks.getActiveChildId },
}));

describe('ParentalControls', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mocks.getActiveChildId.mockReturnValue('child-1');
  });

  it('explains that saved limit and filter preferences are not enforced', async () => {
    render(<ParentalControls />);

    expect(await screen.findByRole('note')).toHaveTextContent(
      'not currently enforced by the app',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));

    expect(mocks.updateSettings).toHaveBeenCalledOnce();
    expect(await screen.findByRole('status')).toHaveTextContent(
      'They do not currently restrict app use or filter content.',
    );
  });

  it('does not carry one child’s unsaved preferences into another child profile', async () => {
    localStorage.setItem('makenna_parental_settings_child-1', JSON.stringify({ dailyTimeLimit: 120 }));
    const { rerender } = render(<ParentalControls />);
    const timeLimit = await screen.findByRole('slider');
    expect(timeLimit).toHaveValue('120');

    mocks.getActiveChildId.mockReturnValue('child-2');
    rerender(<ParentalControls />);

    await waitFor(() => expect(timeLimit).toHaveValue('60'));
  });
});
