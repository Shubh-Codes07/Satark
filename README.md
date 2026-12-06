# Satark 🛡️

**AI Scam Shield: Detect, Explain & Prevent Digital Scams** — built for the **Google PromptWars × Sphoorthy Hackathon**.

Satark ("alert" in Hindi) helps users identify and assess digital scams—phishing messages, fraudulent websites, fake offers, suspicious emails, and social-engineering attempts—explaining why content appears risky and providing clear, actionable guidance in English, Hindi, and Kannada.

---

## Stack

- **Frontend**: React 19 + Vite + React Router (lazy routes, WCAG 2.1 AA, light/dark themes)
- **Backend**: Node.js + Express in `/server` (Helmet, strict CORS, rate limiting, Zod validation, `AppError`)
- **Database & Auth**: Supabase (Postgres with Row Level Security + Guest/Anonymous & Magic Link Auth)
- **AI**: Google Gemini called exclusively from the backend with structured JSON + Zod validation, 1 retry, and deterministic fallback
- **Shared**: Pure deterministic modules & Zod schemas in `/shared`
- **Quality & Testing**: Vitest + Testing Library + Supertest + `vitest-axe`, ESLint (0 warnings), JSDoc typecheck, Prettier, GitHub Actions CI

---

## Features

- **Scam Analyzer (`/check`)**: Paste suspicious SMS, WhatsApp messages, emails, or URLs with fictional example presets, language selection (`en`, `hi`, `kn`), live character count, and client-side PII redaction notice.
- **Assessment Result (`/check/:id`)**: Accessible 4-level risk banner (`low`, `medium`, `high`, `critical`) with icon + text + `0–100` meter, quoted redacted evidence, plain-text URL findings (never clickable links), ordered prevention steps, India cybercrime reporting (`cybercrime.gov.in` / `1930`), and a "Warn your family" safe summary copy button.
- **Check History (`/history`)**: Paginated list of past redacted checks with level badges, timestamps, and delete confirmation.
- **Scam Library (`/library`, `/library/:slug`)**: Public, searchable guide to 10 common Indian and global digital scams with red flags, prevention steps, and fictional examples.
- **Spot-the-Scam Quiz (`/quiz`)**: Public 10-question interactive awareness quiz mixing scam and genuine messages with instant explanations and library links.

---

## Architecture & Safety Principles

- **Four Pillars**: **Detect** (analyzer for messages, emails, URLs), **Explain** (quoted evidence & why it looks risky), **Prevent** (clear actionable next steps), **Empower** (public Scam Library & awareness quiz).
- **Deterministic First**: A pure, unit-tested signal engine in `/shared` computes risk scores and levels (`low`, `medium`, `high`, `critical`). Gemini only explains and personalizes using the engine output and redacted input treated strictly as data; the AI may raise but never lower the engine's risk level.
- **No Server-Side URL Fetching**: Submitted URLs are analyzed strictly as strings—never fetched, visited, or resolved on the server (preventing SSRF and exposure).
- **Privacy & Redaction**: OTPs, card numbers, Aadhaar-like 12-digit numbers, phone numbers, and email addresses are redacted before AI processing or storage.
- **Guidance, Not a Guarantee**: Results are educational guidance and never replace reporting cybercrime to authorities.

---

## API Endpoints

All `/api/checks` endpoints require `Authorization: Bearer <supabase_access_token>` and enforce owner-only access plus a daily cap of 50 checks per user.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Public service health check (`satark-api`) |
| `POST` | `/api/checks` | Analyze suspicious text and/or URL, redact PII, explain via Gemini (with deterministic fallback), and save to `ss_checks` |
| `GET` | `/api/checks?limit=20&offset=0` | List paginated check history for the authenticated user |
| `GET` | `/api/checks/:id` | Fetch a single owned check by UUID |
| `DELETE` | `/api/checks/:id` | Delete a single owned check by UUID |

---

## Environment Setup

Copy the example environment files and fill in your credentials:

- `client/.env.example` → `client/.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`)
- `server/.env.example` → `server/.env` (`PORT`, `CORS_ORIGIN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`)

### Database Migration

Apply `supabase/migrations/00003_satark_schema.sql` in your Supabase SQL Editor. It creates `public.ss_checks` with CHECK constraints, indexes, and owner-only RLS policies without modifying existing tables.

---

## Running & Testing

```bash
# Install dependencies
npm ci
npm --prefix client ci
npm --prefix server ci

# Development servers
npm run dev:server   # Express API on http://localhost:3001
npm run dev:client   # Vite SPA on http://localhost:5173

# Verification
npm run lint         # ESLint across client & server (0 warnings)
npm run typecheck    # JSDoc / checkJs static checks via jsconfig.json
npm test             # Vitest + Testing Library + Supertest + vitest-axe
npm run coverage     # V8 coverage reports with enforced thresholds
npm run build        # Vite production build
```

See [SECURITY.md](SECURITY.md) for vulnerability reporting and security design details.
