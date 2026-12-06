/**
 * Pure deterministic scam risk engine for Satark.
 * Extracts text & URL signals, applies combination floor rules, computes
 * diminishing-returns score (0-100), and redacts all evidence snippets.
 */

import { redactSensitive } from './redaction.js';
import { extractUrls, analyzeUrl } from './urlAnalysis.js';
import { SCAM_SIGNALS } from './scamSignals.js';

export const RISK_LEVEL_ORDER = /** @type {const} */ (['low', 'medium', 'high', 'critical']);

export const LOW_RISK_DESCRIPTION = 'no strong red flags found';

/**
 * Maps a numeric score (0-100) to one of the four risk levels.
 *
 * @param {number} score
 * @returns {'low' | 'medium' | 'high' | 'critical'}
 */
export function scoreToRiskLevel(score) {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

/**
 * Returns the higher of two risk levels.
 *
 * @param {'low' | 'medium' | 'high' | 'critical'} a
 * @param {'low' | 'medium' | 'high' | 'critical'} b
 * @returns {'low' | 'medium' | 'high' | 'critical'}
 */
export function maxRiskLevel(a, b) {
  return RISK_LEVEL_ORDER.indexOf(a) >= RISK_LEVEL_ORDER.indexOf(b) ? a : b;
}

/**
 * Extracts a short, redacted evidence snippet around a regex match.
 *
 * @param {string} text
 * @param {RegExpExecArray | RegExpMatchArray} match
 * @returns {string}
 */
function buildRedactedSnippet(text, match) {
  const index = typeof match.index === 'number' ? match.index : 0;
  const start = Math.max(0, index - 20);
  const end = Math.min(text.length, index + match[0].length + 20);
  const rawSlice = text.slice(start, end).replace(/\s+/g, ' ').trim();
  const redacted = redactSensitive(rawSlice).text;
  const prefix = start > 0 ? '...' : '';
  const suffix = end < text.length ? '...' : '';
  return `${prefix}${redacted.slice(0, 120)}${suffix}`;
}

/**
 * Computes diminishing-returns score (0-100) from signal weights.
 * Uses exponential saturation: 100 * (1 - exp(-sum / 65)) so many weak
 * signals alone do not jump straight to 100.
 *
 * @param {number} totalWeight
 * @returns {number}
 */
function computeDiminishingScore(totalWeight) {
  if (totalWeight <= 0) return 0;
  const raw = Math.round(100 * (1 - Math.exp(-totalWeight / 65)));
  return Math.max(1, Math.min(100, raw));
}

/**
 * Picks the best matching scam type slug from triggered signals and URL findings.
 *
 * @param {Array<{ id: string, weight: number }>} matchedSignals
 * @param {Array<{ id: string, weight: number }>} urlFindings
 * @returns {string}
 */
function inferScamType(matchedSignals, urlFindings) {
  /** @type {Map<string, number>} */
  const slugScores = new Map();

  for (const sig of matchedSignals) {
    const def = SCAM_SIGNALS.find((s) => s.id === sig.id);
    if (!def?.scamTypes) continue;
    for (const slug of def.scamTypes) {
      slugScores.set(slug, (slugScores.get(slug) || 0) + sig.weight);
    }
  }

  if (urlFindings.some((f) => f.id === 'url_brand_impersonation' || f.id === 'url_suspicious_keywords')) {
    slugScores.set('phishing-login', (slugScores.get('phishing-login') || 0) + 15);
  }

  let bestSlug = 'generic';
  let bestScore = 0;
  for (const [slug, total] of slugScores.entries()) {
    if (total > bestScore) {
      bestScore = total;
      bestSlug = slug;
    }
  }

  return bestSlug;
}

/**
 * Analyzes user-submitted text and/or URL purely deterministically.
 * Never makes network calls. Redacts all evidence snippets before returning.
 *
 * @param {{ text?: string, url?: string }} input
 * @returns {{
 *   signals: Array<{ id: string, category: string, weight: number, evidence: string }>,
 *   urlFindings: Array<{ url: string, host: string, registrableDomain: string, findings: Array<{ id: string, weight: number, title: string, evidence: string }> }>,
 *   score: number,
 *   level: 'low' | 'medium' | 'high' | 'critical',
 *   scamType: string,
 *   confidence: 'low' | 'medium' | 'high',
 *   summaryLabel: string
 * }}
 */
export function analyzeContent({ text = '', url = '' } = {}) {
  const safeText = typeof text === 'string' ? text.trim() : '';
  const safeUrl = typeof url === 'string' ? url.trim() : '';

  // 1. Match text signals
  /** @type {Array<{ id: string, category: string, weight: number, evidence: string }>} */
  const signals = [];
  const categoriesSeen = new Set();

  if (safeText) {
    for (const def of SCAM_SIGNALS) {
      for (const pattern of def.patterns) {
        const match = pattern.exec(safeText);
        if (match) {
          signals.push({
            id: def.id,
            category: def.category,
            weight: def.weight,
            evidence: buildRedactedSnippet(safeText, match),
          });
          categoriesSeen.add(def.category);
          break;
        }
      }
    }
  }

  // 2. Collect and analyze URLs (string-only, no network)
  const urlsToCheck = [];
  if (safeUrl) urlsToCheck.push(safeUrl);
  for (const extracted of extractUrls(safeText)) {
    if (!urlsToCheck.includes(extracted)) {
      urlsToCheck.push(extracted);
    }
  }

  const urlFindings = urlsToCheck.slice(0, 5).map((u) => analyzeUrl(u));
  const flatUrlFindings = urlFindings.flatMap((u) => u.findings);

  // 3. Compute diminishing-returns score
  const textWeight = signals.reduce((sum, s) => sum + s.weight, 0);
  const urlWeight = flatUrlFindings.reduce((sum, f) => sum + f.weight, 0);
  let score = computeDiminishingScore(textWeight + urlWeight);
  let level = scoreToRiskLevel(score);

  // 4. Combination floor rules (ensure high-risk combos cannot slip into low/medium)
  const hasUrgency = categoriesSeen.has('urgency');
  const hasThreat = categoriesSeen.has('threat');
  const hasCredReq = categoriesSeen.has('credential_request');
  const hasPayReq = categoriesSeen.has('payment_request');
  const hasImpersonation = categoriesSeen.has('impersonation');
  const hasLookalikeDomain = flatUrlFindings.some(
    (f) => f.id === 'url_brand_impersonation' || f.id === 'url_punycode_or_mixed_script' || f.id === 'url_ip_host',
  );

  if (
    (hasUrgency && hasCredReq) ||
    (hasThreat && hasCredReq) ||
    (hasImpersonation && hasPayReq) ||
    (hasImpersonation && hasCredReq) ||
    (hasLookalikeDomain && hasCredReq) ||
    (hasLookalikeDomain && hasUrgency)
  ) {
    level = maxRiskLevel(level, 'high');
    score = Math.max(score, 55);
  }

  if (hasLookalikeDomain && hasCredReq && (hasUrgency || hasThreat)) {
    level = maxRiskLevel(level, 'critical');
    score = Math.max(score, 78);
  }

  // 5. Scam type and confidence
  const scamType = inferScamType(signals, flatUrlFindings);
  const totalFindings = signals.length + flatUrlFindings.length;
  const confidence = totalFindings >= 3 ? 'high' : totalFindings >= 1 ? 'medium' : 'low';
  const summaryLabel = level === 'low' ? LOW_RISK_DESCRIPTION : `${level} risk detected`;

  return {
    signals,
    urlFindings,
    score,
    level,
    scamType,
    confidence,
    summaryLabel,
  };
}

