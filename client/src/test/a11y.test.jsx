import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { axe } from 'vitest-axe';
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import Check from '../pages/Check';
import CheckResult from '../pages/CheckResult';
import History from '../pages/History';
import Library from '../pages/Library';
import LibraryDetail from '../pages/LibraryDetail';
import Quiz from '../pages/Quiz';
import * as AuthContextModule from '../context/AuthContext';
import * as ApiModule from '../lib/api';

const CHECK_ID = '11111111-1111-4111-8111-111111111111';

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

  it('Check page (/check) has zero axe violations', async () => {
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

  it('CheckResult page (/check/:id) has zero axe violations', async () => {
    const sampleCheck = {
      id: CHECK_ID,
      risk_level: 'high',
      risk_score: 70,
      scam_type: 'kyc-suspension',
      source: 'fallback',
      summary: 'High risk KYC alert.',
      signals: [{ id: 'kyc_or_pan_pending', category: 'impersonation', evidence: 'KYC pending' }],
      url_findings: [],
      explanations: [{ signal_id: 'kyc_or_pan_pending', why_risky: 'Banks do not send KYC links.' }],
      what_to_do: ['Open official app.', 'Verify directly.', 'Report to 1930.'],
      what_not_to_do: ['Do not click links.', 'Do not share OTP.'],
    };

    const { container } = render(
      <MemoryRouter initialEntries={[{ pathname: `/check/${CHECK_ID}`, state: { check: sampleCheck } }]}>
        <main>
          <Routes>
            <Route path="/check/:id" element={<CheckResult />} />
          </Routes>
        </main>
      </MemoryRouter>,
    );
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });

  it('History page (/history) has zero axe violations', async () => {
    vi.spyOn(ApiModule, 'apiFetch').mockResolvedValue({
      data: [
        {
          id: CHECK_ID,
          risk_level: 'medium',
          scam_type: 'generic',
          input_excerpt: 'Sample excerpt',
          created_at: '2026-12-06T06:00:00.000Z',
        },
      ],
      pagination: { limit: 20, offset: 0, total: 1 },
    });

    const { container } = render(
      <MemoryRouter>
        <main>
          <History />
        </main>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Sample excerpt')).toBeInTheDocument();
    });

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

  it('LibraryDetail page has zero axe violations', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/library/kyc-suspension']}>
        <Routes>
          <Route path="/library/:slug" element={<LibraryDetail />} />
        </Routes>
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
