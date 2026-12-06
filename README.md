# Satark 🛡️

**AI Scam Shield: Detect, Explain & Prevent Digital Scams** — built for the **Google PromptWars × Sphoorthy Hackathon**.

> *"Build an AI-powered solution that can identify and assess digital scams such as phishing messages, fraudulent websites, fake offers, suspicious emails, and social-engineering attempts. The solution should explain why content appears risky and help users make safer decisions through clear, actionable guidance."*

Satark ("alert" in Hindi) helps everyday users pause and verify suspicious messages, links, and emails—combining a deterministic rule engine with AI explanations in **English**, **हिन्दी (Hindi)**, and **ಕನ್ನಡ (Kannada)**.

---

## ⚡ How to Evaluate in 60 Seconds

1. **Open the app** (live link or `http://localhost:5173`) and click **"Try the demo"** for instant one-click guest sign-in—no signup required.
2. **Pick a fictional example on `/check`**: Click **KYC suspension SMS**, **UPI collect request**, **Parcel customs fee**, **Task-based job offer**, or **Genuine-looking bank alert**, choose a language, and click **Analyze**.
3. **Read the Assessment Result (`/check/:id`)**: Inspect the 4-level risk banner (`low`, `medium`, `high`, `critical`) with icon + text + `0–100` meter, quoted redacted evidence, plain-text URL findings, ordered prevention steps, India cybercrime reporting (`cybercrime.gov.in` / `1930`), and **"Warn your family"** safe summary copy.
4. **Explore History, Library & Quiz**:
   - **History (`/history`)**: View saved redacted checks, load more, or delete with confirmation.
   - **Scam Library (`/library`)**: Search 10 curated Indian and global scam guides without logging in.
   - **Spot-the-Scam Quiz (`/quiz`)**: Test your instincts on 10 mixed scam and genuine scenarios.

---

## Features Mapped to the 4 Pillars

| Pillar | Implementation in Satark |
| --- | --- |
| **Detect** | Pure deterministic signal engine (`/shared/riskEngine.js`) + string-only URL analyzer (`/shared/urlAnalysis.js`) scoring 25+ English/Hinglish text signals, URL heuristics, and combination floors. |
| **Explain** | Quoted, redacted evidence snippets + AI explanations (with deterministic catalog fallback) in English, Hindi, or Kannada on `/check/:id`. |
| **Prevent** | Clear "What to do now" and "What NOT to do" checklists, India reporting channels (`cybercrime.gov.in`, `1930`), and one-click "Warn your family" summary copy. |
| **Empower** | Public **Scam Library** (`/library`, `/library/:slug`) covering 10 common scam patterns and a 10-question **Spot-the-Scam Quiz** (`/quiz`). |

---

## Architecture

```mermaid
flowchart LR
  Client["React + Vite SPA"] -->|"Bearer JWT"| API["Express API (/api/checks)"]
  API -->|"Pure functions"| Engine["Risk Engine (/shared/riskEngine.js)"]
  Engine --> URL["String-Only URL Analysis (/shared/urlAnalysis.js)"]
  Engine --> Redact["PII Redaction (/shared/redaction.js)"]
  Redact -->|"Untrusted JSON Data Block"| Gemini["Gemini API (server-only)"]
  Gemini -->|"Zod + Safety Guards"| Guard["Level Clamp & Fallback Merge"]
  Catalog["Scam Catalog (/shared/scamTypes.js)"] --> Guard
  Guard -->|"Redacted Excerpt + RLS"| DB["Supabase Postgres (ss_checks)"]
```

- **Deterministic First**: `/shared/riskEngine.js` computes the `0–100` score, risk level (`low`, `medium`, `high`, `critical`), signals, and scam type purely deterministically.
- **AI Guards & Fallback**: `server/src/services/checkService.js` wraps redacted input in `<UNTRUSTED_DATA>`, validates Gemini's JSON via Zod with 1 retry, clamps `risk_level` so AI may raise by at most 1 step and **never lower** it, strips hallucinated signal IDs, rejects unsafe click/call/share advice, and falls back to `/shared/scamTypes.js` if Gemini fails or is rejected.

---

## Safety, Privacy & Honesty

- **Links Are Never Opened**: Submitted URLs are analyzed strictly as strings—Satark never fetches, visits, or resolves URLs on the server (eliminating SSRF and malware exposure).
- **Sensitive Numbers Masked**: `/shared/redaction.js` masks OTPs/PINs/CVVs (`[OTP]`), card numbers (`[CARD]`), Aadhaar/PAN-like IDs (`[ID_NUMBER]`), phone numbers (`[PHONE]`), and emails (`[EMAIL]`) before AI prompts or database storage.
- **Minimal Storage**: Only a redacted excerpt (max 500 chars) and structured assessment are stored in `ss_checks`; raw messages are never persisted.
- **AI Cannot Lower Risk**: The deterministic engine sets the risk floor; AI may raise it by at most one level for caution, never lower it.
- **Guidance, Not a Guarantee**: Satark highlights red flags to help you decide—it is not a guarantee of safety or a substitute for reporting cyber fraud to authorities. Heuristic URL/domain checks approximate registrable domains without a full Public Suffix List.

---

## Security & API Endpoints

- **Controls**: `helmet`, strict `CORS_ORIGIN`, `100kb` body limit, `X-Request-Id` correlation headers, `requireAuth` JWT verification, per-user+IP rate limiting (`30` checks/15m, `120` CRUD/15m), `50` checks/day per-user DB cap, owner-only queries + Postgres RLS on `ss_checks`, and security headers in `client/vercel.json`. See [SECURITY.md](SECURITY.md).

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service health check (`satark-api`) |
| `POST` | `/api/checks` | Bearer JWT | Analyze text/URL, redact PII, explain via Gemini/fallback, save to `ss_checks` |
| `GET` | `/api/checks?limit=20&offset=0` | Bearer JWT | List paginated check history for the owner |
| `GET` | `/api/checks/:id` | Bearer JWT | Fetch a single owned check by UUID |
| `DELETE` | `/api/checks/:id` | Bearer JWT | Delete a single owned check by UUID |

---

## Testing & Coverage

```bash
npm run lint         # ESLint across client & server (0 warnings)
npm run typecheck    # JSDoc / checkJs static checks via jsconfig.json
npm test             # Vitest + Testing Library + Supertest + vitest-axe
npm run coverage     # V8 coverage reports with enforced thresholds
npm run build        # Vite production build
```

**Verified Totals**:
- **Client**: 18 test files, 58 tests passing (including 8 `vitest-axe` accessibility checks with 0 violations) — **91.13% statements / 93.41% lines / 91.71% functions / 78.5% branches** (thresholds: 86% stmts / 88% lines / 86% funcs / 73% branches).
- **Server & Shared**: 9 test files, 50 tests passing — **90.03% statements / 92.59% lines / 93.87% functions / 77.43% branches** (thresholds: 85% stmts / 87% lines / 88% funcs / 72% branches).

---

## Environment & Deployment

- **Client (`client/.env.example` → `client/.env`)**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`
- **Server (`server/.env.example` → `server/.env`)**: `PORT`, `CORS_ORIGIN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`
- **Database**: Apply [supabase/migrations/00003_satark_schema.sql](supabase/migrations/00003_satark_schema.sql) in the Supabase SQL Editor.
- **Deployment Notes**: Deploy `client/` to Vercel (`client/vercel.json`) and `server/` to Render/Railway. On Render's free tier, the backend may sleep after inactivity and take up to ~60 seconds to wake—the landing page sends a warm-up `/api/health` ping and the analyzer displays `SlowServerNotice` after 4 seconds.

---

## Project Structure

```text
Satark/
├── shared/          # Pure redaction, URL analysis, scam signals/types, risk engine, Zod schemas
├── server/          # Express API, requireAuth, rate limiters, checkService, aiClient, Supertest suite
├── client/          # React + Vite SPA, WCAG AA tokens, pages (/check, /history, /library, /quiz), Vitest + axe
├── supabase/        # SQL migrations (00003_satark_schema.sql for ss_checks + RLS)
└── .github/         # CI workflow (lint, typecheck, test, build, npm audit) & Dependabot
```
