import { describe, it, expect } from 'vitest';
import { redactSensitive } from '../../../shared/redaction.js';

describe('redactSensitive', () => {
  it('masks OTPs and verification codes near keywords', () => {
    const res = redactSensitive('Your OTP is 482910 and your PIN 1234. Code: 998877.');
    expect(res.text).toBe('Your OTP is [OTP] and your PIN [OTP]. Code: [OTP].');
    expect(res.counts.otp).toBe(3);
  });

  it('masks card numbers (13-19 digits with spaces or dashes)', () => {
    const res = redactSensitive('Card 4532-1234-5678-9012 was charged.');
    expect(res.text).toBe('Card [CARD] was charged.');
    expect(res.counts.card).toBe(1);
  });

  it('masks Aadhaar-like 12-digit numbers and PAN codes', () => {
    const res = redactSensitive('Aadhaar 1234 5678 9012 and PAN ABCDE1234F required.');
    expect(res.text).toBe('Aadhaar [ID_NUMBER] and PAN [ID_NUMBER] required.');
    expect(res.counts.idNumber).toBe(2);
  });

  it('masks Indian and international phone numbers', () => {
    const res = redactSensitive('Call +91 9876543210 or 9811223344 or +1-415-555-0199.');
    expect(res.text).toBe('Call [PHONE] or [PHONE] or [PHONE].');
    expect(res.counts.phone).toBe(3);
  });

  it('masks email addresses', () => {
    const res = redactSensitive('Reply to support.fake@evil-bank.com now.');
    expect(res.text).toBe('Reply to [EMAIL] now.');
    expect(res.counts.email).toBe(1);
  });

  it('never throws on null, undefined, numbers, or objects', () => {
    expect(redactSensitive(null)).toEqual({
      text: '',
      counts: { otp: 0, card: 0, idNumber: 0, phone: 0, email: 0 },
    });
    expect(redactSensitive(undefined).text).toBe('');
    expect(redactSensitive(12345).text).toBe('12345');
    expect(() => redactSensitive({ a: 1 })).not.toThrow();
  });
});

