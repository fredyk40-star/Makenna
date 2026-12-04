import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../services/ErrorReportingService', () => ({
  default: { capture: vi.fn() },
}));

import RouteErrorBoundary from './RouteErrorBoundary';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

const BrokenPage = () => {
  throw new Error('Page failed to render');
};

const BrowserBackButton = () => {
  const navigate = useNavigate();
  return <button onClick={() => navigate(-1)}>Browser back</button>;
};

describe('RouteErrorBoundary', () => {
  it('shows recovery controls and resets after navigating home', () => {
    render(
      <MemoryRouter initialEntries={['/broken']}>
        <RouteErrorBoundary>
          <Routes>
            <Route path="/broken" element={<BrokenPage />} />
            <Route path="/" element={<h1>Home page</h1>} />
          </Routes>
        </RouteErrorBoundary>
      </MemoryRouter>,
    );

    expect(screen.getByText('Technical Issue')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Go to Home' }));

    expect(screen.getByRole('heading', { name: 'Home page' })).toBeInTheDocument();
  });

  it('recovers when browser back leaves a route that failed to render', () => {
    render(
      <MemoryRouter initialEntries={['/home', '/broken']} initialIndex={1}>
        <BrowserBackButton />
        <RouteErrorBoundary>
          <Routes>
            <Route path="/broken" element={<BrokenPage />} />
            <Route path="/home" element={<h1>Home page</h1>} />
          </Routes>
        </RouteErrorBoundary>
      </MemoryRouter>,
    );

    expect(screen.getByText('Technical Issue')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Browser back' }));

    expect(screen.getByRole('heading', { name: 'Home page' })).toBeInTheDocument();
  });
});
