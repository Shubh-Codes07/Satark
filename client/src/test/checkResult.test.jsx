import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import CheckResult from '../pages/CheckResult';
import * as ApiModule from '../lib/api';

const CHECK_ID = '11111111-1111-4111-8111-111111111111';

function makeCheck(overrides = {}) {
  return {
    id: CHECK_ID,
    risk_level: 'critical',
    risk_score: 88,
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
    url_findings: [
      {
        url: 'http://sbi-kyc-update.example/verify',
        host: 'sbi-kyc-update.example',
        registrableDomain: 'sbi-kyc-update.example',
        findings: [
          {
            id: 'url_brand_impersonation',
            weight: 30,
            title: 'Possible brand impersonation targeting "sbi"',
            evidence: 'sbi-kyc-update.example',
          },
        ],
      },
    ],
    explanations: [
      {
        signal_id: 'kyc_or_pan_pending',
        why_risky: 'Banks never ask for KYC updates through random SMS links.',
      },
    ],
    what_to_do: ['Open your official bank app.', 'Call 1930 if money was lost.', 'Block the sender.'],
    what_not_to_do: ['Do not click the link.', 'Do not share OTPs.'],
    ...overrides,
  };
}

function renderResult(stateCheck = null) {
  return render(
    <MemoryRouter
      initialEntries={[{ pathname: `/check/${CHECK_ID}`, state: stateCheck ? { check: stateCheck } : null }]}
    >
      <Routes>
        <Route path="/check/:id" element={<CheckResult />} />
        <Route path="/history" element={<div>History Page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CheckResult Page (/check/:id)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders all 4 risk levels with exact verdict wording and low-risk not-a-guarantee note', () => {
    const cases = [
      ['critical', /Very likely a scam/i],
      ['high', /Likely a scam/i],
      ['medium', /Suspicious: be careful/i],
      ['low', /No strong red flags found/i],
    ];

    for (const [level, verdictRegex] of cases) {
      const { unmount } = renderResult(makeCheck({ risk_level: level, risk_score: 50 }));
      expect(screen.getAllByText(verdictRegex).length).toBeGreaterThanOrEqual(1);
      if (level === 'low') {
        expect(screen.getByText(/This is not a guarantee that it is safe\./i)).toBeInTheDocument();
      }
      unmount();
    }
  });

  it('shows signals, evidence, non-clickable URL findings, and scam type link', () => {
    renderResult(makeCheck());

    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '88');
    expect(screen.getAllByText(/Risk score 88 out of 100/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/AI-assisted analysis/i)).toBeInTheDocument();
    expect(screen.getByText(/your bank KYC update is pending/i)).toBeInTheDocument();
    expect(screen.getByText(/Possible brand impersonation targeting "sbi"/i)).toBeInTheDocument();

    // Submitted URL must NEVER be rendered as a clickable link
    expect(
      screen.queryByRole('link', { name: /sbi-kyc-update\.example/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('http://sbi-kyc-update.example/verify')).toBeInTheDocument();

    // Scam type link points to /library/:slug
    expect(screen.getByRole('link', { name: /Learn how KYC \/ Account Suspension Scam works/i })).toHaveAttribute(
      'href',
      '/library/kyc-suspension',
    );
  });

  it('handles Warn your family clipboard copy success and failure', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    renderResult(makeCheck());

    fireEvent.click(screen.getByRole('button', { name: /Warn your family/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('status')).toHaveTextContent(/copied to clipboard/i);
    });

    writeText.mockRejectedValueOnce(new Error('Denied'));
    fireEvent.click(screen.getByRole('button', { name: /Warn your family/i }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Could not copy automatically/i);
    });
  });

  it('handles delete confirmation and 404 not-found state', async () => {
    const delSpy = vi.spyOn(ApiModule, 'apiFetch').mockResolvedValue({ data: { deleted: true } });
    renderResult(makeCheck());

    fireEvent.click(screen.getByRole('button', { name: /Delete this check/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm delete/i }));

    await waitFor(() => {
      expect(delSpy).toHaveBeenCalledWith(`/checks/${CHECK_ID}`, { method: 'DELETE' });
      expect(screen.getByText('History Page')).toBeInTheDocument();
    });

    const err404 = new Error('Not found');
    err404.status = 404;
    vi.spyOn(ApiModule, 'apiFetch').mockRejectedValueOnce(err404);
    renderResult(null);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Check not found/i })).toBeInTheDocument();
    });
  });
});

