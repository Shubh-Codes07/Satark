import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Check from '../pages/Check';
import * as ApiModule from '../lib/api';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Check Analyzer Page (/check)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockNavigate.mockReset();
    localStorage.clear();
  });

  it('renders privacy note, validation when neither field is provided, and focuses textarea', () => {
    render(
      <MemoryRouter>
        <Check />
      </MemoryRouter>,
    );

    expect(screen.getByText(/We never open links/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Analyze$/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      /Provide either a suspicious message\/email or a URL/i,
    );
    expect(document.activeElement).toBe(screen.getByLabelText(/Paste the message or email/i));
  });

  it('shows validation error when URL exceeds max length', () => {
    render(
      <MemoryRouter>
        <Check />
      </MemoryRouter>,
    );

    const urlInput = screen.getByLabelText(/Paste a link/i);
    fireEvent.change(urlInput, { target: { value: `https://example.com/${'a'.repeat(2040)}` } });
    fireEvent.click(screen.getByRole('button', { name: /^Analyze$/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/2048 characters or fewer/i);
    expect(document.activeElement).toBe(urlInput);
  });

  it('fills form with fictional example and navigates on successful submit', async () => {
    const mockResult = {
      id: '11111111-1111-4111-8111-111111111111',
      risk_level: 'high',
      risk_score: 68,
      scam_type: 'kyc-suspension',
      summary: 'High risk KYC scam.',
    };
    const apiSpy = vi.spyOn(ApiModule, 'apiFetch').mockResolvedValue({ data: mockResult });

    render(
      <MemoryRouter>
        <Check />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /KYC suspension SMS/i }));
    expect(screen.getByLabelText(/Paste the message or email/i).value).toMatch(/Fictional example/i);
    expect(screen.getByLabelText(/Paste a link/i).value).toMatch(/sbi-kyc-update\.example/i);

    fireEvent.click(screen.getByRole('button', { name: /^Analyze$/i }));

    await waitFor(() => {
      expect(apiSpy).toHaveBeenCalledWith('/checks', expect.objectContaining({ method: 'POST' }));
      expect(mockNavigate).toHaveBeenCalledWith(`/check/${mockResult.id}`, {
        state: { check: mockResult },
      });
    });
  });

  it('displays friendly 429 daily limit and generic server error messages', async () => {
    const err429 = new Error('Too many');
    err429.status = 429;
    vi.spyOn(ApiModule, 'apiFetch').mockRejectedValueOnce(err429);

    render(
      <MemoryRouter>
        <Check />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/Paste the message or email/i), {
      target: { value: 'Share OTP 123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Analyze$/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Daily limit reached/i);
    });

    const err500 = new Error('Internal DB crash');
    err500.status = 500;
    vi.spyOn(ApiModule, 'apiFetch').mockRejectedValueOnce(err500);

    fireEvent.click(screen.getByRole('button', { name: /^Analyze$/i }));

    await waitFor(() => {
      const alert = screen.getByRole('alert');
      expect(alert).toHaveTextContent(/Unable to reach the Satark analysis server/i);
      expect(alert).not.toHaveTextContent(/Internal DB crash/i);
    });
  });
});

