import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mocks = vi.hoisted(() => ({
  toggleTheme: vi.fn(),
}));

vi.mock('../../context/ThemeContext', () => ({
  useTheme: () => ({ theme: 'light', toggleTheme: mocks.toggleTheme }),
}));

import StudyLampBackdrop from './StudyLampBackdrop';

describe('StudyLampBackdrop', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps an accessible lamp theme toggle available on mobile in light mode', async () => {
    const user = userEvent.setup();
    render(<StudyLampBackdrop />);

    await user.click(screen.getByRole('button', { name: 'Toggle study lamp theme' }));

    expect(mocks.toggleTheme).toHaveBeenCalledOnce();
  });
});
