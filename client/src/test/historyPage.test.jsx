import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import History from '../pages/History';
import * as ApiModule from '../lib/api';

describe('History Page (/history)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders empty state with link to /check', async () => {
    vi.spyOn(ApiModule, 'apiFetch').mockResolvedValue({
      data: [],
      pagination: { limit: 20, offset: 0, total: 0 },
    });

    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /No saved checks yet/i })).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /Check something suspicious/i })).toHaveAttribute(
      'href',
      '/check',
    );
  });

  it('renders populated list, supports delete confirmation, and load more', async () => {
    const row1 = {
      id: '11111111-1111-4111-8111-111111111111',
      risk_level: 'high',
      scam_type: 'upi-refund-collect',
      input_excerpt: 'Accept UPI collect request...',
      created_at: '2026-12-06T06:00:00.000Z',
    };
    const row2 = {
      id: '22222222-2222-4222-8222-222222222222',
      risk_level: 'low',
      scam_type: 'generic',
      input_excerpt: 'Meeting at 5 PM...',
      created_at: '2026-12-05T06:00:00.000Z',
    };

    const apiSpy = vi
      .spyOn(ApiModule, 'apiFetch')
      .mockResolvedValueOnce({
        data: [row1],
        pagination: { limit: 20, offset: 0, total: 2 },
      })
      .mockResolvedValueOnce({
        data: [row2],
        pagination: { limit: 20, offset: 1, total: 2 },
      })
      .mockResolvedValueOnce({ data: { deleted: true } });

    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Accept UPI collect request/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Load more/i }));
    await waitFor(() => {
      expect(screen.getByText(/Meeting at 5 PM/i)).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByRole('button', { name: /^Delete$/i });
    fireEvent.click(deleteButtons[0]);
    fireEvent.click(screen.getByRole('button', { name: /Confirm delete/i }));

    await waitFor(() => {
      expect(apiSpy).toHaveBeenCalledWith(`/checks/${row1.id}`, { method: 'DELETE' });
      expect(screen.queryByText(/Accept UPI collect request/i)).not.toBeInTheDocument();
    });
  });

  it('renders error state and retries on Retry click', async () => {
    const apiSpy = vi
      .spyOn(ApiModule, 'apiFetch')
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        data: [],
        pagination: { limit: 20, offset: 0, total: 0 },
      });

    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Unable to load your check history/i);
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));

    await waitFor(() => {
      expect(apiSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByRole('heading', { name: /No saved checks yet/i })).toBeInTheDocument();
    });
  });
});

