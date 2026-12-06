import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, renderHook, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../pages/Login';
import { useTheme } from '../hooks/useTheme';
import * as AuthContextModule from '../context/AuthContext';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Login Page (/login)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockNavigate.mockReset();
  });

  it('handles guest sign-in success and error', async () => {
    const signInAsGuest = vi
      .fn()
      .mockResolvedValueOnce({ user: { is_anonymous: true } })
      .mockRejectedValueOnce(new Error('Guest disabled'));

    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      loading: false,
      signIn: vi.fn(),
      signInAsGuest,
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    const demoBtn = screen.getByRole('button', { name: /Try the demo \(no signup\)/i });
    fireEvent.click(demoBtn);

    await waitFor(() => {
      expect(signInAsGuest).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith('/check', { replace: true });
    });

    fireEvent.click(demoBtn);
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Guest disabled/i);
    });
  });

  it('validates email and sends magic link', async () => {
    const signIn = vi.fn().mockResolvedValue({});
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      loading: false,
      signIn,
      signInAsGuest: vi.fn(),
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    const emailInput = screen.getByLabelText(/Email Address/i);
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Magic Sign-In Link/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email address/i);

    fireEvent.change(emailInput, { target: { value: 'user@satark.app' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Magic Sign-In Link/i }));

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith('user@satark.app');
      expect(screen.getByRole('alert')).toHaveTextContent(/Magic link sent!/i);
    });
  });
});

describe('useTheme hook', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('toggles theme and persists preference under satark-theme', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');

    act(() => {
      result.current.toggle();
    });
    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem('satark-theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    act(() => {
      result.current.toggle();
    });
    expect(result.current.theme).toBe('light');
    expect(localStorage.getItem('satark-theme')).toBe('light');
  });
});

