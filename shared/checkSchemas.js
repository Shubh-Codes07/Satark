import { z } from 'zod';

export const MAX_CHECK_TEXT_LENGTH = 4000;
export const MAX_CHECK_URL_LENGTH = 2048;

export const SUPPORTED_LANGUAGES = /** @type {const} */ (['en', 'hi', 'kn']);
export const RISK_LEVELS_ENUM = /** @type {const} */ (['low', 'medium', 'high', 'critical']);

export const createCheckSchema = z
  .object({
    text: z.string().max(MAX_CHECK_TEXT_LENGTH, 'Text must be 4000 characters or fewer').optional().default(''),
    url: z.string().max(MAX_CHECK_URL_LENGTH, 'URL must be 2048 characters or fewer').optional().default(''),
    language: z.enum(SUPPORTED_LANGUAGES).optional().default('en'),
  })
  .refine((val) => val.text.trim().length > 0 || val.url.trim().length > 0, {
    message: 'Provide either a suspicious message/email or a URL to analyze.',
    path: ['text'],
  });

export const aiCheckOutputSchema = z.object({
  summary: z.string().trim().min(1).max(600),
  scam_type_opinion: z.string().trim().min(1).max(120),
  risk_opinion: z.enum(RISK_LEVELS_ENUM),
  explanations: z.array(
    z.object({
      signal_id: z.string().trim().min(1).max(120),
      why_risky: z.string().trim().min(1).max(400),
    }),
  ),
  what_to_do: z.array(z.string().trim().min(1).max(260)).min(3).max(5),
  what_not_to_do: z.array(z.string().trim().min(1).max(260)).min(2).max(4),
});

