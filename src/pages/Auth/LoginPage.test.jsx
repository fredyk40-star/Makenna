import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import userEvent from '@testing-library/user-event';

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
}));

vi.mock('../../context/useChildAccount', () => ({
  useChildAccount: () => ({
    login: mocks.login,
    error: null,
    clearError: vi.fn(),
  }),
}));

vi.mock('../../context/useVoiceGuide', () => ({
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
  it('returns to the teacher dashboard after signing in from teacher access', async () => {
    const user = userEvent.setup();
    mocks.login.mockResolvedValue({});
    render(
      <MemoryRouter initialEntries={[{
        pathname: '/login',
        state: { from: { pathname: '/teacher' } },
      }]}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/teacher" element={<p>Teacher dashboard opened</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Child ID'), 'kid20345635');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.type(screen.getByLabelText('PIN or password'), '1234');
    await user.click(screen.getByRole('button', { name: 'Log In 🚀' }));

    expect(await screen.findByText('Teacher dashboard opened')).toBeInTheDocument();
    expect(mocks.login).toHaveBeenCalledWith('kid20345635', '1234');
  });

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
