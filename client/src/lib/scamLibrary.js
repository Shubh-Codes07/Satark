import { SCAM_TYPES, SCAM_TYPE_BY_SLUG } from '@shared/scamTypes';

export const SCAM_TYPE_ICONS = {
  'kyc-suspension': '🪪',
  'upi-refund-collect': '💸',
  'otp-customer-care': '📞',
  'parcel-customs-fee': '📦',
  'fake-job-task-investment': '💼',
  'lottery-prize': '🎟️',
  'digital-arrest': '⚖️',
  'utility-disconnection': '⚡',
  'phishing-login': '🎣',
  'romance-sextortion': '💔',
};

/**
 * Returns the icon for a scam type slug.
 *
 * @param {string} slug
 * @returns {string}
 */
export function getScamTypeIcon(slug) {
  return SCAM_TYPE_ICONS[slug] || '🛡️';
}

/**
 * Filters the shared scamTypes catalog by title and summary (case-insensitive).
 *
 * @param {string} query
 * @returns {typeof SCAM_TYPES}
 */
export function filterScamTypes(query) {
  const q = typeof query === 'string' ? query.trim().toLowerCase() : '';
  if (!q) return SCAM_TYPES;
  return SCAM_TYPES.filter(
    (item) =>
      item.title.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q),
  );
}

/**
 * Finds a scam type by slug along with its previous and next entries for navigation.
 *
 * @param {string} slug
 */
export function getScamLibraryNeighbors(slug) {
  const item = SCAM_TYPE_BY_SLUG.get(slug);
  if (!item) {
    return { item: null, prev: null, next: null };
  }
  const idx = SCAM_TYPES.findIndex((t) => t.slug === slug);
  const prev = idx > 0 ? SCAM_TYPES[idx - 1] : null;
  const next = idx >= 0 && idx < SCAM_TYPES.length - 1 ? SCAM_TYPES[idx + 1] : null;
  return { item, prev, next };
}

