import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';

vi.mock('../../context/ChildAccountContext', () => ({
  useChildAccount: () => ({
    login: vi.fn(),
    error: null,
    clearError: vi.fn(),
  }),
}));

vi.mock('../../context/VoiceGuideContext', () => ({
  useVoiceGuide: () => ({
    playError: vi.fn(),
    playSuccess: vi.fn(),
  }),
}));

vi.mock('../../components/LoginGuidance/LoginGuidance', () => ({
  default: () => null,
}));

// The decorative backdrop expects the real ThemeProvider; it is irrelevant here.
vi.mock('../../components/auth/StudyLampBackdrop', () => ({
  default: () => null,
}));

import LoginPage from './LoginPage';

describe('LoginPage', () => {
  it('does not show biometric setup or guidance on the child login screen', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.queryByText('Biometric Login')).not.toBeInTheDocument();
    expect(screen.queryByText('How does it work?')).not.toBeInTheDocument();
    expect(screen.queryByText('Enable Biometric Login')).not.toBeInTheDocument();
  });

  it('guides login through Child ID and PIN steps with progress and a back path', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    const progress = screen.getByRole('progressbar', { name: 'Login progress' });
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByLabelText('Child ID')).toBeInTheDocument();
    expect(screen.queryByLabelText('PIN or password')).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Child ID'), 'kid20345635');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(progress).toHaveAttribute('aria-valuenow', '2');
    expect(screen.getByLabelText('PIN or password')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Great start!');

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText('Child ID')).toHaveValue('kid20345635');
    expect(progress).toHaveAttribute('aria-valuenow', '1');
  });
});
