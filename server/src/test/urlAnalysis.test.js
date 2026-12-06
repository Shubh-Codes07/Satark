import { describe, it, expect } from 'vitest';
import { extractUrls, analyzeUrl, getRegistrableDomain } from '../../../shared/urlAnalysis.js';

describe('urlAnalysis (string-only)', () => {
  it('extracts URLs from text and strips trailing punctuation', () => {
    const urls = extractUrls('Visit https://example.com/login, or www.test.org/kyc.');
    expect(urls).toEqual(['https://example.com/login', 'www.test.org/kyc']);
  });

  it('approximates registrable domains with known two-part suffixes', () => {
    expect(getRegistrableDomain('retail.sbi.co.in')).toBe('sbi.co.in');
    expect(getRegistrableDomain('login.amazon.in')).toBe('amazon.in');
    expect(getRegistrableDomain('sub.example.co.uk')).toBe('example.co.uk');
  });

  it('flags punycode, IP host, @ symbol, shorteners, suspicious TLDs, and plain http', () => {
    const puny = analyzeUrl('https://xn--sbi-90a.com/login');
    expect(puny.findings.some((f) => f.id === 'url_punycode_or_mixed_script')).toBe(true);

    const ip = analyzeUrl('http://192.168.1.50/verify');
    expect(ip.findings.some((f) => f.id === 'url_ip_host')).toBe(true);
    expect(ip.findings.some((f) => f.id === 'url_plain_http')).toBe(true);

    const atSym = analyzeUrl('https://sbi.co.in@evil.xyz/login');
    expect(atSym.findings.some((f) => f.id === 'url_at_symbol')).toBe(true);
    expect(atSym.findings.some((f) => f.id === 'url_suspicious_tld')).toBe(true);

    const shortener = analyzeUrl('https://bit.ly/3xFakeKyc');
    expect(shortener.findings.some((f) => f.id === 'url_shortener')).toBe(true);
  });

  it('flags sbi-kyc-update.com for brand impersonation but NOT genuine sbi.co.in', () => {
    const fake = analyzeUrl('http://sbi-kyc-update.com/verify');
    expect(fake.findings.some((f) => f.id === 'url_brand_impersonation')).toBe(true);
    expect(fake.findings.some((f) => f.id === 'url_suspicious_keywords')).toBe(true);

    const genuine = analyzeUrl('https://retail.sbi.co.in/retail/login.htm');
    expect(genuine.findings.some((f) => f.id === 'url_brand_impersonation')).toBe(false);

    const genuineAmazon = analyzeUrl('https://www.amazon.in/gp/css/homepage.html');
    expect(genuineAmazon.findings.some((f) => f.id === 'url_brand_impersonation')).toBe(false);
  });

  it('flags long tracking URLs only for length without false brand impersonation', () => {
    const longUrl = `https://newsletter.example.com/track?id=${'a'.repeat(105)}`;
    const res = analyzeUrl(longUrl);
    expect(res.findings.some((f) => f.id === 'url_very_long')).toBe(true);
    expect(res.findings.some((f) => f.id === 'url_brand_impersonation')).toBe(false);
  });
});

