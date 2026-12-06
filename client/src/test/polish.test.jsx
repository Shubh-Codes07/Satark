import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SlowServerNotice from '../components/SlowServerNotice/SlowServerNotice';
import { useSlowLoading } from '../hooks/useSlowLoading';
import Landing from '../pages/Landing';
import * as AuthContextModule from '../context/AuthContext';
import * as ApiModule from '../lib/api';

function SlowHarness({ loading }) {
  const isSlow = useSlowLoading(loading);
  return <SlowServerNotice show={isSlow} />;
}

describe('SlowServerNotice & Landing Warm-up', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('SlowServerNotice appears after 4s of loading and disappears when loading completes', () => {
    vi.useFakeTimers();

    const { rerender } = render(<SlowHarness loading={true} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Waking up the server/i);

    rerender(<SlowHarness loading={false} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('Landing warms up /api/health once per session', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      loading: false,
      signInAsGuest: vi.fn(),
    });
    const fetchSpy = vi.spyOn(ApiModule, 'apiFetch').mockResolvedValue({ status: 'ok' });

    const { unmount } = render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    );
    expect(fetchSpy).toHaveBeenCalledWith('/health');

    unmount();
    render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    );
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
