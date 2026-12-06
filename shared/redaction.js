/**
 * Pure PII and sensitive-token redaction utility for Satark.
 * Masks OTPs, card numbers, Aadhaar/PAN IDs, phone numbers, and emails
 * before any text is sent to Gemini or persisted to the database.
 */

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD_RE = /(?<!\d)\d(?:[ -]?\d){12,18}(?!\d)/g;
const PAN_RE = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g;
const AADHAAR_RE = /(?<!\d)\d{4}[ -]?\d{4}[ -]?\d{4}(?!\d)/g;
const OTP_BEFORE_RE = /(\b(?:otp|code|pin|cvv|passcode|verification(?:\s+code)?)\b[^0-9\n]{0,20})(\b\d{4,8}\b)/gi;
const OTP_AFTER_RE = /(\b\d{4,8}\b)([^0-9\n]{0,20}\b(?:otp|code|pin|cvv|passcode)\b)/gi;
const PHONE_INTL_RE = /(?<!\w)\+\d{1,3}[\s.-]?(?:\(?\d{2,5}\)?[\s.-]?){2,4}\d{2,4}(?!\d)/g;
const PHONE_IN_RE = /(?<!\d)(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g;

/**
 * Redacts sensitive values from user-submitted text.
 * Never throws on unexpected or non-string inputs.
 *
 * @param {unknown} input - Raw text to redact
 * @returns {{ text: string, counts: { otp: number, card: number, idNumber: number, phone: number, email: number } }}
 */
export function redactSensitive(input) {
  const counts = {
    otp: 0,
    card: 0,
    idNumber: 0,
    phone: 0,
    email: 0,
  };

  if (input === null || input === undefined) {
    return { text: '', counts };
  }

  let text;
  try {
    text = typeof input === 'string' ? input : String(input);
  } catch {
    return { text: '', counts };
  }

  if (!text) {
    return { text: '', counts };
  }

  // 1. Email addresses
  text = text.replace(EMAIL_RE, () => {
    counts.email += 1;
    return '[EMAIL]';
  });

  // 2. Card-like numbers (13-19 digits with optional spaces/dashes)
  text = text.replace(CARD_RE, (match) => {
    const digitsOnly = match.replace(/\D/g, '');
    if (digitsOnly.length >= 13 && digitsOnly.length <= 19) {
      counts.card += 1;
      return '[CARD]';
    }
    return match;
  });

  // 3. PAN-like codes (ABCDE1234F)
  text = text.replace(PAN_RE, () => {
    counts.idNumber += 1;
    return '[ID_NUMBER]';
  });

  // 4. Aadhaar-like 12-digit numbers
  text = text.replace(AADHAAR_RE, (match) => {
    const digitsOnly = match.replace(/\D/g, '');
    if (digitsOnly.length === 12) {
      counts.idNumber += 1;
      return '[ID_NUMBER]';
    }
    return match;
  });

  // 5. OTPs / verification codes / PINs / CVVs near trigger keywords
  text = text.replace(OTP_BEFORE_RE, (_, prefix) => {
    counts.otp += 1;
    return `${prefix}[OTP]`;
  });
  text = text.replace(OTP_AFTER_RE, (_, _digits, suffix) => {
    counts.otp += 1;
    return `[OTP]${suffix}`;
  });

  // 6. Phone numbers (Indian 10-digit/+91 and generic international)
  text = text.replace(PHONE_INTL_RE, () => {
    counts.phone += 1;
    return '[PHONE]';
  });
  text = text.replace(PHONE_IN_RE, () => {
    counts.phone += 1;
    return '[PHONE]';
  });

  return { text, counts };
}

