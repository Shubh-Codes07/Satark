import { describe, it, expect } from 'vitest';
import { SCAM_SIGNALS, SIGNAL_CATEGORIES } from '../../../shared/scamSignals.js';
import { SCAM_TYPES } from '../../../shared/scamTypes.js';
import { analyzeContent, scoreToRiskLevel, LOW_RISK_DESCRIPTION } from '../../../shared/riskEngine.js';

describe('Scam Signal Catalog & Types Integrity', () => {
  it('has unique signal IDs, valid categories, positive weights, and valid regexes', () => {
    const ids = new Set();
    const validCategories = new Set(SIGNAL_CATEGORIES);

    for (const sig of SCAM_SIGNALS) {
      expect(ids.has(sig.id)).toBe(false);
      ids.add(sig.id);
      expect(validCategories.has(sig.category)).toBe(true);
      expect(sig.weight).toBeGreaterThan(0);
      expect(sig.patterns.length).toBeGreaterThan(0);
      for (const re of sig.patterns) {
        expect(re).toBeInstanceOf(RegExp);
      }
      expect(sig.explanation.length).toBeGreaterThan(5);
      expect(sig.safeHint.length).toBeGreaterThan(5);
    }
  });

  it('has 10 unique scam types with required educational fields', () => {
    expect(SCAM_TYPES.length).toBe(10);
    const slugs = new Set();
    for (const item of SCAM_TYPES) {
      expect(slugs.has(item.slug)).toBe(false);
      slugs.add(item.slug);
      expect(item.title.length).toBeGreaterThan(3);
      expect(item.whatToDo.length).toBeGreaterThanOrEqual(2);
      expect(item.whatNotToDo.length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('riskEngine.analyzeContent', () => {
  it('maps score boundaries to low (<25), medium (25-49), high (50-74), critical (75+)', () => {
    expect(scoreToRiskLevel(0)).toBe('low');
    expect(scoreToRiskLevel(24)).toBe('low');
    expect(scoreToRiskLevel(25)).toBe('medium');
    expect(scoreToRiskLevel(49)).toBe('medium');
    expect(scoreToRiskLevel(50)).toBe('high');
    expect(scoreToRiskLevel(74)).toBe('high');
    expect(scoreToRiskLevel(75)).toBe('critical');
    expect(scoreToRiskLevel(100)).toBe('critical');
  });

  it('flags KYC SMS with fake link as high/critical and redacts sensitive evidence', () => {
    const res = analyzeContent({
      text: 'URGENT: Your SBI KYC update is pending and account will be blocked within 2 hours. Share OTP 482910 at http://sbi-kyc-update.com/verify or call +91 9876543210.',
    });
    expect(['high', 'critical']).toContain(res.level);
    expect(res.scamType).toBe('kyc-suspension');
    const serialized = JSON.stringify(res);
    expect(serialized).not.toContain('482910');
    expect(serialized).not.toContain('9876543210');
  });

  it('flags UPI collect request', () => {
    const res = analyzeContent({
      text: 'Your refund is pending. Accept the UPI collect request and enter your UPI PIN to receive money.',
    });
    expect(['high', 'critical']).toContain(res.level);
    expect(res.scamType).toBe('upi-refund-collect');
  });

  it('flags parcel/customs fee, lottery, task-job, digital arrest, and utility disconnection', () => {
    expect(
      analyzeContent({
        text: 'Your parcel is held at customs. Pay customs fee of Rs 45 within 2 hours.',
      }).scamType,
    ).toBe('parcel-customs-fee');

    expect(
      analyzeContent({
        text: 'Congratulations! You have won KBC lottery cash prize. Pay processing fee of Rs 2500.',
      }).scamType,
    ).toBe('lottery-prize');

    expect(
      analyzeContent({
        text: 'Work from home part-time job earn Rs 3000 daily! Complete prepaid task and join our Telegram HR.',
      }).scamType,
    ).toBe('fake-job-task-investment');

    const digitalArrest = analyzeContent({
      text: 'This is Mumbai Police Cyber Crime. You are under digital arrest. Stay on video call and do not tell anyone.',
    });
    expect(['high', 'critical']).toContain(digitalArrest.level);
    expect(digitalArrest.scamType).toBe('digital-arrest');

    expect(
      analyzeContent({
        text: 'Electricity bill not updated. Power will be disconnected tonight. Call officer at 9876543210.',
      }).scamType,
    ).toBe('utility-disconnection');
  });

  it('keeps genuine bank transaction alert (no link, no request) at low or medium, never critical', () => {
    const res = analyzeContent({
      text: 'Your A/c XX1234 is debited with Rs 500.00 on 06-12-2026 at Merchant XYZ. Available balance Rs 12,400.',
    });
    expect(['low', 'medium']).toContain(res.level);
    expect(res.level).not.toBe('critical');
  });

  it('rates plain friendly message as low with "no strong red flags found"', () => {
    const res = analyzeContent({
      text: 'Hey, are we still meeting for coffee at 5 PM near Indiranagar?',
    });
    expect(res.level).toBe('low');
    expect(res.summaryLabel).toBe(LOW_RISK_DESCRIPTION);
    expect(res.signals).toEqual([]);
  });

  it('enforces combination floor: urgency + credential_request is at least high', () => {
    const res = analyzeContent({
      text: 'Act now within 10 minutes and share your OTP.',
    });
    expect(['high', 'critical']).toContain(res.level);
    expect(res.score).toBeGreaterThanOrEqual(55);
  });
});

