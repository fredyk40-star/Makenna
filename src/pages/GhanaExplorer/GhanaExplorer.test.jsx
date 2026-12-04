import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../context/useChildAccount', () => ({
  useChildAccount: () => ({ childId: null }),
}));

vi.mock('framer-motion', async () => {
  const React = await import('react');
  const createMotionElement = (tag) => {
    const MockMotionElement = ({ children, initial, animate, exit, transition, whileHover, ...props }) =>
      React.createElement(tag, props, children);
    MockMotionElement.displayName = `MockMotion${tag}`;
    return MockMotionElement;
  };

  return {
    motion: {
      div: createMotionElement('div'),
      button: createMotionElement('button'),
    },
    AnimatePresence: ({ children }) => React.createElement(React.Fragment, null, children),
  };
});

const GhanaExplorer = (await import('./GhanaExplorer')).default;

describe('GhanaExplorer', () => {
  it('makes the Adinkra guide and discovery activity available', () => {
    render(
      <MemoryRouter>
        <GhanaExplorer />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Discover Adinkra Symbols' })).toBeInTheDocument();
    expect(screen.getByText('Sankofa (Return and fetch it)')).toBeInTheDocument();
    expect(screen.getByTitle('Adinkra symbols and meanings guide')).toHaveAttribute(
      'src',
      '/adinkra-symbols-and-meanings.pdf#view=FitH',
    );
    expect(screen.getByRole('link', { name: 'Open full guide' })).toHaveAttribute(
      'href',
      '/adinkra-symbols-and-meanings.pdf',
    );
    expect(screen.getByRole('link', { name: 'Download guide' })).toHaveAttribute('download');
  });
});
