import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AppShell from '../components/layout/AppShell/AppShell';
import * as AuthContextModule from '../context/AuthContext';

describe('AppShell Navigation and Guest Banner', () => {
  it('renders Satark navigation links and Home link after Sign out, and Sign out still works', async () => {
    const signOut = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: { id: 'u1', email: 'user@satark.app' },
      isGuest: false,
      signOut,
    });

    render(
      <MemoryRouter initialEntries={['/check']}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/check" element={<div>Analyzer View</div>} />
          </Route>
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getAllByRole('link', { name: /Check/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: /History/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: /Library/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: /Quiz/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Analyzer View')).toBeInTheDocument();

    const signOutButtons = screen.getAllByRole('button', { name: /^Sign out$/i });
    const homeLinks = screen.getAllByRole('link', { name: /^Home$/i });
    expect(homeLinks.length).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < homeLinks.length; i += 1) {
      expect(homeLinks[i]).toHaveAttribute('href', '/');
      const order = signOutButtons[i].compareDocumentPosition(homeLinks[i]);
      expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }

    fireEvent.click(signOutButtons[0]);
    await waitFor(() => {
      expect(signOut).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });
  });

  it('shows dismissible guest notice when signed in as guest', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: { id: 'guest-1', is_anonymous: true },
      isGuest: true,
      signOut: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/check']}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/check" element={<div>Analyzer View</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('status', { name: /Guest session notice/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Dismiss guest notice/i }));
    expect(screen.queryByRole('status', { name: /Guest session notice/i })).not.toBeInTheDocument();
  });
});
