/**
 * Centralized operational constants for the Satark backend.
 */

/** Global IP rate limit: allows normal SPA traffic while blocking automated floods. */
export const GLOBAL_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  max: 300,
};

/** Scam check history CRUD rate limit per authenticated user. */
export const CHECKS_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  max: 120,
};

/** AI scam explanation rate limit keyed by user ID + IP to protect Gemini quota. */
export const AI_CHECK_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  max: 30,
};

/** Daily maximum scam checks per authenticated user. */
export const AI_DAILY_USER_CAP = 50;

/** Maximum redacted excerpt length stored in ss_checks. */
export const MAX_EXCERPT_LENGTH = 500;

/** Pagination bounds for GET /api/checks. */
export const DEFAULT_HISTORY_LIMIT = 20;
export const MAX_HISTORY_LIMIT = 50;

/** Gemini structured JSON timeout (15s) before falling back to deterministic catalog. */
export const AI_REQUEST_TIMEOUT_MS = 15000;

/** Milliseconds in one 24-hour day, used for date lookback windows. */
export const MS_PER_DAY = 24 * 60 * 60 * 1000;
