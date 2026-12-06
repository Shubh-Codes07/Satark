import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AppShell from '../components/layout/AppShell/AppShell';
import Check from '../pages/Check';
import CheckResult from '../pages/CheckResult';
import History from '../pages/History';
import * as AuthContextModule from '../context/AuthContext';
import * as ApiModule from '../lib/api';

const CHECK_ID = '11111111-1111-4111-8111-111111111111';

describe('End-to-end mocked client integration flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('analyzes an example on /check -> views result on /check/:id -> deletes on /history', async () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: { id: 'usr-1', email: 'evaluator@satark.app' },
      isGuest: false,
      signOut: vi.fn(),
    });

    let checksStore = [];

    vi.spyOn(ApiModule, 'apiFetch').mockImplementation(async (endpoint, options = {}) => {
      if (endpoint === '/checks' && options.method === 'POST') {
        const created = {
          id: CHECK_ID,
          input_kind: 'mixed',
          input_excerpt: 'Fictional example: Dear customer, your bank KYC update is pending...',
          created_at: '2026-12-06T07:00:00.000Z',
          risk_level: 'high',
          risk_score: 68,
          scam_type: 'kyc-suspension',
          source: 'gemini',
          summary: 'Strong KYC phishing indicators detected.',
          signals: [
            {
              id: 'kyc_or_pan_pending',
              category: 'impersonation',
              weight: 18,
              evidence: '...your bank KYC update is pending...',
            },
          ],
          url_findings: [],
          explanations: [
            {
              signal_id: 'kyc_or_pan_pending',
              why_risky: 'Banks do not send KYC links over SMS.',
            },
          ],
          what_to_do: ['Open your official bank app.', 'Verify inside the app.', 'Report to 1930.'],
          what_not_to_do: ['Do not click the link.', 'Do not share OTPs.'],
        };
        checksStore = [created];
        return { success: true, data: created };
      }

      if (endpoint.startsWith('/checks?')) {
        return {
          success: true,
          data: checksStore,
          pagination: { limit: 20, offset: 0, total: checksStore.length },
        };
      }

      if (endpoint === `/checks/${CHECK_ID}` && options.method === 'DELETE') {
        checksStore = [];
        return { success: true, data: { deleted: true, id: CHECK_ID } };
      }

      throw new Error(`Unexpected endpoint: ${endpoint}`);
    });

    render(
      <MemoryRouter initialEntries={['/check']}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/check" element={<Check />} />
            <Route path="/check/:id" element={<CheckResult />} />
            <Route path="/history" element={<History />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    // 1. Fill example and submit on /check
    fireEvent.click(screen.getByRole('button', { name: /KYC suspension SMS/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Analyze$/i }));

    // 2. Verify result page renders verdict and signal evidence
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: /Assessment Result/i })).toBeInTheDocument();
    });
    expect(screen.getAllByText(/Likely a scam/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/your bank KYC update is pending/i)).toBeInTheDocument();

    // 3. Navigate to History via sidebar link
    fireEvent.click(screen.getAllByRole('link', { name: /History/i })[0]);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: /Check History/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/Dear customer, your bank KYC update is pending/i)).toBeInTheDocument();

    // 4. Delete the check with confirmation
    fireEvent.click(screen.getByRole('button', { name: /^Delete$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm delete/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /No saved checks yet/i })).toBeInTheDocument();
    });
  });
});

