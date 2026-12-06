/**
 * Risk level metadata for Satark's 4-level scale (low, medium, high, critical).
 * Every risk level includes a text label, verdict wording, accessible icon,
 * and CSS token names so risk is never communicated by color alone.
 */
export const RISK_LEVELS = {
  low: {
    key: 'low',
    label: 'Low Risk',
    verdict: 'No strong red flags found',
    icon: '✅',
    description: 'No strong scam indicators found, but always verify before sharing sensitive details.',
    fgVar: '--risk-low-fg',
    bgVar: '--risk-low-bg',
    borderVar: '--risk-low-border',
  },
  medium: {
    key: 'medium',
    label: 'Medium Risk',
    verdict: 'Suspicious: be careful',
    icon: '⚠️',
    description: 'Some suspicious cues detected. Pause and verify through an official channel.',
    fgVar: '--risk-medium-fg',
    bgVar: '--risk-medium-bg',
    borderVar: '--risk-medium-border',
  },
  high: {
    key: 'high',
    label: 'High Risk',
    verdict: 'Likely a scam',
    icon: '🚨',
    description: 'Strong scam signals present. Do not click links, share OTPs, or send money.',
    fgVar: '--risk-high-fg',
    bgVar: '--risk-high-bg',
    borderVar: '--risk-high-border',
  },
  critical: {
    key: 'critical',
    label: 'Critical Risk',
    verdict: 'Very likely a scam',
    icon: '🛑',
    description: 'Severe scam pattern detected. Block, ignore, and report immediately.',
    fgVar: '--risk-critical-fg',
    bgVar: '--risk-critical-bg',
    borderVar: '--risk-critical-border',
  },
};

/**
 * Returns metadata for a risk level key, defaulting to 'medium' if unknown.
 *
 * @param {string} level
 * @returns {typeof RISK_LEVELS.low}
 */
export function getRiskLevelMeta(level) {
  return RISK_LEVELS[level] || RISK_LEVELS.medium;
}
