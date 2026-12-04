import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PrivacyPanel from './PrivacyPanel';
import PrivacyService from '../../services/PrivacyService';

describe('PrivacyPanel', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a useful error when deleting data fails unexpectedly', async () => {
    vi.spyOn(PrivacyService, 'deleteAll').mockRejectedValue(new Error('storage unavailable'));
    render(<PrivacyPanel />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Type DELETE to confirm' }), {
      target: { value: 'DELETE' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Delete everything' }));

    expect(await screen.findByText('Could not delete all data: storage unavailable')).toBeInTheDocument();
  });
});
