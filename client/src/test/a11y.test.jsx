import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'vitest-axe';
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import Check from '../pages/Check';
import Library from '../pages/Library';
import Quiz from '../pages/Quiz';
import * as AuthContextModule from '../context/AuthContext';

describe('Automated Accessibility (axe) checks', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      loading: false,
      signIn: vi.fn(),
      signInAsGuest: vi.fn(),
    });
  });

  it('Landing page has zero axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    );
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });

  it('Login page has zero axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });

  it('Check page has zero axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <main>
          <Check />
        </main>
      </MemoryRouter>,
    );
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });

  it('Library page has zero axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <Library />
      </MemoryRouter>,
    );
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });

  it('Quiz page has zero axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <Quiz />
      </MemoryRouter>,
    );
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
