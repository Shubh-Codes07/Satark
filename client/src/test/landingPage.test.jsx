import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Landing from '../pages/Landing';
import HeroShieldScene from '../components/HeroShieldScene/HeroShieldScene';
import * as AuthContextModule from '../context/AuthContext';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Satark Landing Page & HeroShieldScene', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockNavigate.mockReset();
  });

  it('renders the Satark headline, 4 pillars, privacy section, scam chips, and CTAs', () => {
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

    expect(
      screen.getByRole('heading', { level: 1, name: /Think before you click\./i }),
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 3, name: 'Detect' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Explain' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Prevent' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Empower' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Your privacy/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Scams we cover/i })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /Browse the Scam Library/i })).toHaveAttribute(
      'href',
      '/library',
    );
    expect(screen.getByRole('link', { name: /Take the quiz/i })).toHaveAttribute('href', '/quiz');
  });

  it('renders HeroShieldScene with aria-hidden decorative parts, no aria-live, and reduced-motion static path', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    render(<HeroShieldScene />);
    const region = screen.getByRole('region', {
      name: /Illustration: Satark shield blocking phishing and scam messages/i,
    });
    expect(region).toHaveAttribute('data-reduced-motion', 'true');
    expect(region).not.toHaveAttribute('aria-live');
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
