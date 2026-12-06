import { Router } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { z } from 'zod';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../lib/errors.js';
import {
  AI_CHECK_RATE_LIMIT,
  CHECKS_RATE_LIMIT,
  DEFAULT_HISTORY_LIMIT,
  MAX_HISTORY_LIMIT,
} from '../config/constants.js';
import { createCheckSchema } from '../../../shared/checkSchemas.js';
import {
  analyzeAndSaveCheck,
  listChecks,
  getCheckById,
  deleteCheckById,
} from '../services/checkService.js';

export const checksRouter = Router();

const uuidSchema = z.string().uuid('Invalid check ID format.');

const checksCrudLimiter = rateLimit({
  windowMs: CHECKS_RATE_LIMIT.windowMs,
  max: CHECKS_RATE_LIMIT.max,
  keyGenerator: (req) => `${req.user?.id || 'anon'}:${ipKeyGenerator(req.ip || '')}`,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Too many requests. Please wait a few minutes and try again.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
});

const aiCheckLimiter = rateLimit({
  windowMs: AI_CHECK_RATE_LIMIT.windowMs,
  max: AI_CHECK_RATE_LIMIT.max,
  keyGenerator: (req) => `${req.user?.id || 'anon'}:${ipKeyGenerator(req.ip || '')}`,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Too many scam checks in a short period. Please wait 15 minutes and try again.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
});

// All /api/checks routes require authentication
checksRouter.use(requireAuth);
checksRouter.use(checksCrudLimiter);

/**
 * Validates :id param as UUID, throwing 400 AppError if invalid.
 *
 * @param {string} id
 * @returns {string}
 */
function parseCheckId(id) {
  const parsed = uuidSchema.safeParse(id);
  if (!parsed.success) {
    throw new AppError('Invalid check ID format.', 400, 'INVALID_ID');
  }
  return parsed.data;
}

/**
 * POST /api/checks — Analyze suspicious text and/or URL and persist redacted result.
 */
checksRouter.post('/', aiCheckLimiter, async (req, res, next) => {
  try {
    const parsed = createCheckSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || 'Invalid check input.',
        400,
        'VALIDATION_ERROR',
        parsed.error.issues,
      );
    }

    const result = await analyzeAndSaveCheck({
      userId: req.user.id,
      text: parsed.data.text,
      url: parsed.data.url,
      language: parsed.data.language,
      reqId: req.requestId || 'unknown',
    });

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/checks — List latest checks for the authenticated user with pagination.
 */
checksRouter.get('/', async (req, res, next) => {
  try {
    const rawLimit = Number(req.query.limit);
    const rawOffset = Number(req.query.offset);
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(Math.floor(rawLimit), 1), MAX_HISTORY_LIMIT)
      : DEFAULT_HISTORY_LIMIT;
    const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset) : 0;

    const { checks, total } = await listChecks(req.user.id, { limit, offset });

    res.status(200).json({
      success: true,
      data: checks,
      pagination: { limit, offset, total },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/checks/:id — Fetch a single owned check by UUID.
 */
checksRouter.get('/:id', async (req, res, next) => {
  try {
    const checkId = parseCheckId(req.params.id);
    const check = await getCheckById(req.user.id, checkId);
    res.status(200).json({
      success: true,
      data: check,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/checks/:id — Delete a single owned check by UUID.
 */
checksRouter.delete('/:id', async (req, res, next) => {
  try {
    const checkId = parseCheckId(req.params.id);
    const result = await deleteCheckById(req.user.id, checkId);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
});

