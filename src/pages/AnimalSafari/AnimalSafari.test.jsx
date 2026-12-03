import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import AnimalSafari from './AnimalSafari';

describe('AnimalSafari', () => {
  it('lets children browse the 500 newly added animals', () => {
    render(
      <MemoryRouter>
        <AnimalSafari />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'New animals (500)' }));
    expect(screen.getByText('Showing 1–24 of 500 animals')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search animals' }), {
      target: { value: 'African civet' },
    });
    expect(screen.getByRole('button', { name: 'Learn about African civet' })).toBeInTheDocument();
  });

  it('searches animals and opens a lesson with learning details', () => {
    render(
      <MemoryRouter>
        <AnimalSafari />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search animals' }), {
      target: { value: 'narwhal' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Learn about Narwhal' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Narwhal' })).toBeInTheDocument();
    expect(screen.getByText('Where this group lives')).toBeInTheDocument();
    expect(screen.getByText('What animals in this group eat')).toBeInTheDocument();
  });
});
