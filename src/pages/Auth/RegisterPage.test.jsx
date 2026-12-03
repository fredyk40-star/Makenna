import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const mocks = vi.hoisted(() => ({
  register: vi.fn(),
  playError: vi.fn(),
  validatePin: vi.fn(pin => /^\d{4}$|^\d{8}$/.test(pin)),
  validatePassword: vi.fn(password => password.length >= 8),
}));

vi.mock('../../context/useChildAccount', () => ({
  useChildAccount: () => ({
    register: mocks.register,
    error: null,
    clearError: vi.fn(),
  }),
}));

vi.mock('../../context/useVoiceGuide', () => ({
  useVoiceGuide: () => ({ playError: mocks.playError }),
}));

vi.mock('../../components/common/CelebrationPopup', () => ({
  default: ({ isOpen, onClose }) => (
    isOpen ? <button type="button" onClick={onClose}>Continue to teacher dashboard</button> : null
  ),
}));

vi.mock('../../components/LoginGuidance/LoginGuidance', () => ({
  default: () => null,
}));

vi.mock('../../components/auth/StudyLampBackdrop', () => ({
  default: () => null,
}));

vi.mock('../../services/ChildAccountService', () => ({
  ChildAccountService: {
    validatePin: mocks.validatePin,
    validatePassword: mocks.validatePassword,
  },
}));

import RegisterPage from './RegisterPage';

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates each short step, keeps entered details, and registers on the final step', async () => {
    const user = userEvent.setup();
    mocks.register.mockResolvedValue({
      fullName: 'Mia',
      childId: 'kid20345635',
      parentEmail: 'grownup@example.com',
      welcomeEmailSent: false,
    });

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    const progress = screen.getByRole('progressbar', { name: 'Account setup progress' });
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    expect(screen.queryByLabelText('Parent email')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter your name.');

    await user.type(screen.getByLabelText('Your name'), 'Mia');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(progress).toHaveAttribute('aria-valuenow', '2');
    expect(screen.getByLabelText('Parent email')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Parent email'), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid parent email address.');

    await user.clear(screen.getByLabelText('Parent email'));
    await user.type(screen.getByLabelText('Parent email'), 'grownup@example.com');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(progress).toHaveAttribute('aria-valuenow', '3');
    expect(screen.getByRole('status')).toHaveTextContent('final step');

    await user.type(screen.getByLabelText('Choose a PIN'), '1234');
    await user.type(screen.getByLabelText('Confirm your PIN'), '1234');
    await user.click(screen.getByRole('button', { name: 'Create Account 🚀' }));

    await waitFor(() => {
      expect(mocks.register).toHaveBeenCalledWith('Mia', '1234', 'grownup@example.com');
    });
  });

  it('returns a new learner account to the teacher dashboard when signup starts there', async () => {
    const user = userEvent.setup();
    mocks.register.mockResolvedValue({
      fullName: 'Mia',
      childId: 'kid20345635',
      parentEmail: 'grownup@example.com',
      welcomeEmailSent: false,
    });

    render(
      <MemoryRouter initialEntries={[{
        pathname: '/register',
        state: { from: { pathname: '/teacher' } },
      }]}
      >
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/teacher" element={<p>Teacher dashboard opened</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Your name'), 'Mia');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.type(screen.getByLabelText('Parent email'), 'grownup@example.com');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.type(screen.getByLabelText('Choose a PIN'), '1234');
    await user.type(screen.getByLabelText('Confirm your PIN'), '1234');
    await user.click(screen.getByRole('button', { name: 'Create Account 🚀' }));
    await user.click(await screen.findByRole('button', { name: 'Continue to teacher dashboard' }));

    expect(await screen.findByText('Teacher dashboard opened')).toBeInTheDocument();
  });
});
