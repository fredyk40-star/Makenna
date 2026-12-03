import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../context/VoiceGuideContext', () => ({
  useVoiceGuide: () => ({
    speak: vi.fn(),
    cancel: vi.fn(),
    isSpeaking: false,
    isMuted: true,
  }),
}));

import LoginGuidance from './LoginGuidance';

describe('LoginGuidance', () => {
  it('keeps the optional guide collapsed until requested', async () => {
    const user = userEvent.setup();
    render(<LoginGuidance pageType="register" />);

    expect(screen.queryByText('Enter Your Name')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Expand guidance' }));

    expect(screen.getByText('Enter Your Name')).toBeInTheDocument();
  });
});
