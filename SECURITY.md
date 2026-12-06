# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `1.x` (main) | Yes |

## Reporting a Vulnerability

If you discover a security issue in Satark, please **open a private GitHub Security Advisory** on this repository rather than filing a public issue. Include steps to reproduce, affected files/routes, and any suggested remediation.

## Scope

- Express API (`server/src/`)
- React client (`client/src/`, `client/vercel.json`)
- Shared redaction, URL analysis, risk engine, and catalogs (`shared/`)
- Supabase SQL migrations & RLS policies (`supabase/migrations/`)

## Security Design Summary

- **Server-side secrets**: `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` are strictly server-only and validated on startup via Zod.
- **Authentication & Ownership**: All `/api/checks` routes require a verified Supabase Bearer JWT (`requireAuth`) and enforce `owner_id = req.user.id` in queries alongside Postgres RLS policies on `ss_checks`.
- **Rate Limiting & Daily Cap**: Global IP rate limiting plus per-user/IP rate limits on `/api/checks` (`30` checks / 15 min, `120` CRUD / 15 min) and a `50` checks/day per-user database cap.
- **No Server-Side URL Fetching (SSRF Prevention)**: Submitted URLs are analyzed strictly as strings in `shared/urlAnalysis.js` and are never fetched, visited, or resolved on the server.
- **PII Redaction & Prompt-Injection Guards**: `shared/redaction.js` masks OTPs, card numbers, Aadhaar/PAN IDs, phones, and emails before AI prompts or database storage. Gemini receives redacted content inside `<UNTRUSTED_DATA>` with strict system instructions, Zod validation + 1 retry, risk-level clamping (AI may raise by at most 1 level and never lower), banned-guidance rejection, and deterministic fallback.
- **Production Hardening Note**: Enable Supabase **CAPTCHA** and **anonymous sign-in rate limits** in the Supabase Dashboard under **Authentication → Providers / Attack Protection** before public production launch.
