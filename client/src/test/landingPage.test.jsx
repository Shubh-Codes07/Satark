import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Landing from '../pages/Landing';
import * as AuthContextModule from '../context/AuthContext';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Satark Landing Page', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockNavigate.mockReset();
  });

  it('renders the Satark headline, 4 pillars, safety note, Try the demo CTAs, and Sign in link when logged out', () => {
    const mockSignInGuest = vi.fn().mockResolvedValue({ user: { is_anonymous: true } });
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      session: null,
      loading: false,
      signInAsGuest: mockSignInGuest,
    });

    render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    );

    const heading = screen.getByRole('heading', {
      level: 1,
      name: /Think before you click\./i,
    });
    expect(heading).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 3, name: 'Detect' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Explain' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Prevent' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Empower' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: /Safety & Privacy Note/i })).toBeInTheDocument();

    const demoButtons = screen.getAllByRole('button', { name: /^Try the demo$/i });
    expect(demoButtons.length).toBeGreaterThanOrEqual(1);

    const signInLinks = screen.getAllByRole('link', { name: /^Sign in$/i });
    expect(signInLinks.length).toBeGreaterThanOrEqual(1);
    expect(signInLinks[0]).toHaveAttribute('href', '/login');
  });

  it('calls signInAsGuest and navigates to /check when "Try the demo" is clicked', async () => {
    const mockSignInGuest = vi.fn().mockResolvedValue({
      session: { access_token: 'demo-token' },
    });
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      session: null,
      loading: false,
      signInAsGuest: mockSignInGuest,
    });

    render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    );

    const demoButtons = screen.getAllByRole('button', { name: /^Try the demo$/i });
    fireEvent.click(demoButtons[0]);

    await waitFor(() => {
      expect(mockSignInGuest).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith('/check');
    });
  });

  it('shows analyzer link when user is already signed in', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: { id: 'usr-1', email: 'user@satark.app' },
      session: { access_token: 'valid-token' },
      loading: false,
      signInAsGuest: vi.fn(),
    });

    render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /Open analyzer/i })).toHaveAttribute('href', '/check');
    expect(screen.getByRole('link', { name: /Check a message/i })).toHaveAttribute('href', '/check');
  });
});
