/**
 * Pure string-only URL extraction and heuristic analysis for Satark.
 * NEVER fetches, visits, or resolves URLs over the network (SSRF & safety rule).
 */

import { redactSensitive } from './redaction.js';

const URL_EXTRACT_RE = /\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi;

const TWO_PART_SUFFIXES = new Set([
  'co.in',
  'gov.in',
  'org.in',
  'net.in',
  'ac.in',
  'co.uk',
  'org.uk',
  'com.au',
  'net.au',
]);

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  'tiny.cc',
]);

const SUSPICIOUS_TLDS = new Set([
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'xyz',
  'top',
  'buzz',
  'click',
  'loan',
  'work',
  'zip',
  'mov',
]);

const SUSPICIOUS_URL_KEYWORDS = [
  'login',
  'signin',
  'verify',
  'kyc',
  'update',
  'secure',
  'refund',
  'claim',
  'unlock',
  'suspend',
  'reward',
  'prize',
  'upi',
];

const BRAND_CATALOG = [
  { name: 'sbi', domains: ['sbi.co.in', 'onlinesbi.sbi', 'sbi.com'] },
  { name: 'hdfc', domains: ['hdfcbank.com', 'hdfc.com'] },
  { name: 'icici', domains: ['icicibank.com'] },
  { name: 'axis', domains: ['axisbank.com'] },
  { name: 'paytm', domains: ['paytm.com'] },
  { name: 'phonepe', domains: ['phonepe.com'] },
  { name: 'googlepay', domains: ['pay.google.com', 'gpay.app'] },
  { name: 'amazon', domains: ['amazon.in', 'amazon.com'] },
  { name: 'flipkart', domains: ['flipkart.com'] },
  { name: 'google', domains: ['google.com', 'google.co.in'] },
  { name: 'microsoft', domains: ['microsoft.com', 'live.com', 'office.com'] },
  { name: 'apple', domains: ['apple.com', 'icloud.com'] },
  { name: 'netflix', domains: ['netflix.com'] },
  { name: 'whatsapp', domains: ['whatsapp.com'] },
  { name: 'indiapost', domains: ['indiapost.gov.in'] },
  { name: 'uidai', domains: ['uidai.gov.in'] },
  { name: 'aadhaar', domains: ['uidai.gov.in'] },
  { name: 'incometax', domains: ['incometax.gov.in'] },
  { name: 'irctc', domains: ['irctc.co.in'] },
  { name: 'dhl', domains: ['dhl.com'] },
  { name: 'fedex', domains: ['fedex.com'] },
  { name: 'bsnl', domains: ['bsnl.co.in'] },
  { name: 'electricity', domains: ['bescom.co.in', 'mahadiscom.in', 'tatapower.com', 'bsesdelhi.com'] },
];

const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const NON_ASCII_RE = /[^\x20-\x7E]/;
const LONG_URL_THRESHOLD = 100;

/**
 * Computes Levenshtein edit distance between two strings.
 *
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * Approximates the registrable domain using the last two labels, or last three
 * for known two-part public suffixes (co.in, gov.in, org.in, co.uk, com.au, etc.).
 * Limitation: does not bundle a full Public Suffix List; uncommon multi-part
 * country suffixes are approximated to two labels.
 *
 * @param {string} hostname
 * @returns {string}
 */
export function getRegistrableDomain(hostname) {
  const clean = (hostname || '').toLowerCase().replace(/\.+$/, '');
  const labels = clean.split('.').filter(Boolean);
  if (labels.length <= 2) return labels.join('.');
  const lastTwo = `${labels[labels.length - 2]}.${labels[labels.length - 1]}`;
  if (TWO_PART_SUFFIXES.has(lastTwo) && labels.length >= 3) {
    return `${labels[labels.length - 3]}.${lastTwo}`;
  }
  return lastTwo;
}

/**
 * Extracts URLs from free-form text without visiting or resolving them.
 *
 * @param {string} text
 * @returns {string[]}
 */
export function extractUrls(text) {
  if (typeof text !== 'string' || !text.trim()) return [];
  const matches = text.match(URL_EXTRACT_RE) || [];
  const seen = new Set();
  const result = [];
  for (const raw of matches) {
    const cleaned = raw.replace(/[),.;:!?\]'"]+$/, '');
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
    }
  }
  return result;
}

/**
 * Normalizes digit-for-letter lookalikes (0->o, 1->l, 3->e, 5->s, 4->a) for brand checks.
 *
 * @param {string} str
 * @returns {string}
 */
function normalizeLookalikes(str) {
  return str.replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/4/g, 'a');
}

/**
 * Analyzes a single URL string using pure static heuristics (no network calls).
 *
 * @param {string} urlString
 * @returns {{
 *   url: string,
 *   host: string,
 *   registrableDomain: string,
 *   findings: Array<{ id: string, weight: number, title: string, evidence: string }>
 * }}
 */
export function analyzeUrl(urlString) {
  const trimmed = typeof urlString === 'string' ? urlString.trim() : '';
  const redactedInput = redactSensitive(trimmed).text;
  const findings = [];

  if (!trimmed) {
    return { url: '', host: '', registrableDomain: '', findings };
  }

  // Detect '@' before path (credential/host obfuscation)
  const beforePath = trimmed.replace(/^https?:\/\//i, '').split('/')[0];
  if (beforePath.includes('@')) {
    findings.push({
      id: 'url_at_symbol',
      weight: 22,
      title: 'URL contains "@" symbol to disguise the true destination',
      evidence: redactedInput.slice(0, 120),
    });
  }

  // Punycode or non-ASCII / mixed-script lookalike (check before URL() in case invalid punycode throws)
  if (trimmed.toLowerCase().includes('xn--') || NON_ASCII_RE.test(trimmed)) {
    findings.push({
      id: 'url_punycode_or_mixed_script',
      weight: 25,
      title: 'Uses punycode (xn--) or non-standard characters that can spoof lookalike domains',
      evidence: redactedInput.slice(0, 120),
    });
  }

  let parsed;
  try {
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
    parsed = new URL(withScheme);
  } catch {
    findings.push({
      id: 'url_malformed',
      weight: 15,
      title: 'Malformed or obfuscated URL structure',
      evidence: redactedInput.slice(0, 120),
    });
    return { url: redactedInput, host: '', registrableDomain: '', findings };
  }

  const host = parsed.hostname.toLowerCase();
  const registrableDomain = getRegistrableDomain(host);
  const labels = host.split('.').filter(Boolean);
  const tld = labels[labels.length - 1] || '';
  const pathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();

  // Plain HTTP
  if (/^http:\/\//i.test(trimmed)) {
    findings.push({
      id: 'url_plain_http',
      weight: 8,
      title: 'Unencrypted HTTP link instead of HTTPS',
      evidence: host,
    });
  }

  // IP address host (IPv4 or IPv6)
  if (IPV4_RE.test(host) || host.startsWith('[') || host.includes(':')) {
    findings.push({
      id: 'url_ip_host',
      weight: 28,
      title: 'Uses a raw IP address instead of a domain name',
      evidence: host,
    });
  }

  // Excessive subdomains
  if (labels.length >= 4) {
    findings.push({
      id: 'url_excessive_subdomains',
      weight: 14,
      title: 'Excessive subdomains often used to hide the real domain',
      evidence: host,
    });
  }

  // Very long URL
  if (trimmed.length > LONG_URL_THRESHOLD) {
    findings.push({
      id: 'url_very_long',
      weight: 8,
      title: 'Unusually long URL that may hide tracking or redirects',
      evidence: `${trimmed.length} characters`,
    });
  }

  // Known URL shortener
  if (URL_SHORTENERS.has(registrableDomain) || URL_SHORTENERS.has(host)) {
    findings.push({
      id: 'url_shortener',
      weight: 16,
      title: 'Uses a URL shortener that hides the final destination',
      evidence: registrableDomain,
    });
  }

  // Suspicious TLD
  if (SUSPICIOUS_TLDS.has(tld)) {
    findings.push({
      id: 'url_suspicious_tld',
      weight: 14,
      title: `Uses a high-abuse top-level domain (.${tld})`,
      evidence: host,
    });
  }

  // Hyphen-heavy host or digit-for-letter substitutions
  const hyphenCount = (host.match(/-/g) || []).length;
  const hasDigitLookalike = /[a-z][01345][a-z]|[a-z]{2,}[01345]/i.test(labels[0] || '');
  if (hyphenCount >= 3 || hasDigitLookalike) {
    findings.push({
      id: 'url_hyphen_or_digit_lookalike',
      weight: 15,
      title: 'Domain uses multiple hyphens or digit-for-letter lookalike characters',
      evidence: host,
    });
  }

  // Suspicious keywords in host or path
  const matchedKeywords = SUSPICIOUS_URL_KEYWORDS.filter(
    (kw) => host.includes(kw) || pathAndQuery.includes(kw),
  );
  if (matchedKeywords.length > 0) {
    findings.push({
      id: 'url_suspicious_keywords',
      weight: Math.min(18, 6 + matchedKeywords.length * 4),
      title: 'URL contains sensitive action keywords (such as login, verify, kyc, or refund)',
      evidence: matchedKeywords.slice(0, 4).join(', '),
    });
  }

  // Brand impersonation check
  const sld = registrableDomain.split('.')[0] || '';
  const normalizedSld = normalizeLookalikes(sld);
  const hostWithoutRegistrable = host.slice(0, Math.max(0, host.length - registrableDomain.length));

  for (const brand of BRAND_CATALOG) {
    const isGenuine = brand.domains.some(
      (d) => registrableDomain === d || host === d || host.endsWith(`.${d}`),
    );
    if (isGenuine) continue;

    const brandInSubdomainOrPath =
      hostWithoutRegistrable.includes(brand.name) ||
      pathAndQuery.includes(brand.name) ||
      (sld.includes(brand.name) && sld !== brand.name);

    const dist = levenshtein(normalizedSld, brand.name);
    const isTyposquat =
      brand.name.length >= 4 && (dist === 1 || (dist === 2 && brand.name.length >= 6));

    if (brandInSubdomainOrPath || isTyposquat) {
      findings.push({
        id: 'url_brand_impersonation',
        weight: 30,
        title: `Possible brand impersonation targeting "${brand.name}" on an unrelated domain`,
        evidence: `${host} (registrable: ${registrableDomain})`,
      });
      break;
    }
  }

  return {
    url: redactedInput,
    host,
    registrableDomain,
    findings,
  };
}

