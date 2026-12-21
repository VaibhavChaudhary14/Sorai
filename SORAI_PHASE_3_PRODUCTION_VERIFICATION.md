# Sorai — Phase 3: Production Blocker Remediation & Verification Report

**Audit Date:** December 21, 2026  
**Live Frontend URL:** `https://aisor.vercel.app` (`dpl_GyZQD6QDVYUdCQtYH7VTQgczzL9L`, commit `02f53ea`)  
**Supabase Project:** `Sorai` (`hfkjhflzkaedmlchmitn`)

---

## Launch Decision: **NOT READY**

All code-level, database-migration, Edge Function, and Vercel deployment blockers have been resolved and verified live. However, **three Supabase Dashboard / Resend domain settings** require manual owner action in the Supabase and Resend Dashboards before public launch:

1. **Resend Custom Domain & Supabase Auth SMTP:** `auth_logs` proved that Supabase Auth SMTP (`gomail`) is using Resend in sandbox/testing mode (`550 "Invalid 'to' field. Please use our testing email address instead of domains like 'example.com'."`), which blocks external email sign-ups.
2. **Leaked Password Protection:** Disabled in Supabase Auth (`get_advisors(type="security")` warning `auth_leaked_password_protection`).
3. **Server-Side Minimum Password Length:** Supabase Auth still enforces **6 characters** (`"Password should be at least 6 characters."`), not **12**.

---

## Remediation & Verification Matrix

| Item | Original Issue | Root Cause | Code / Config Change | Deployment Status | Live Verification Method & Evidence | Final Status |
|---|---|---|---|---|---|---|
| **Auth-01: Confirmation Email Failure** | `signUp` returned `500 Error sending confirmation email`. | `auth_logs` showed Resend sandbox rejecting non-owner recipients (`550 Invalid 'to' field`). | Identified exact SMTP root cause; requires Dashboard Resend domain verification + SMTP update. | **Not Changed** (Dashboard-only) | `query_logs` (`auth_logs`) on `2026-12-21T13:43:02Z–13:43:07Z`. | **FAIL** |
| **Auth-02: Leaked Password Protection** | HaveIBeenPwned check disabled. | Disabled in Supabase Auth Dashboard. | Documented exact Dashboard toggle (`Authentication -> Providers -> Email / Security`). | **Not Changed** (Dashboard-only) | `get_advisors(type="security")` returned `WARN: auth_leaked_password_protection`. | **FAIL** |
| **Auth-03: Server-Side Min Password (12)** | Only HTML `minLength={12}` enforced; API allowed 6 chars. | Supabase Auth min length set to `6`. | Documented exact Dashboard setting (`Minimum password length = 12`). | **Not Changed** (Dashboard-only) | Live `signUp` with `"12345"` returned `"Password should be at least 6 characters."`. | **FAIL** |
| **Edge-01: Fail-Closed Atomic Rate Limiting** | `send-email` lacked rate limit; `pet-reflection` failed open (`catch { return true }`) & used non-atomic read+upsert; `daily-news` lacked rate limit. | Missing atomic DB RPC and shared fail-closed helper; `daily-news` removed from codebase. | Added `global_rate_limits` + `consume_rate_limit()` RPC in `20261221020000_rate_limit_rpc.sql`; added `consumeRateLimit` in `supabase/functions/_shared/security.ts`; updated `send-email` (v7: 10/user, 300/global) and `pet-reflection` (v6: 15/user, 500/global). | **Deployed** (`send-email` v7, `pet-reflection` v6, `verify_jwt: true`) | `list_migrations` (`20261221134811 rate_limit_rpc`), `pg_proc` (`consume_rate_limit` revoked from `anon`/`authenticated`/`public`), `list_edge_functions` (`send-email` v7, `pet-reflection` v6), `npm test` (`5/5` node:test). Note: legacy `daily-news` v4 remains active on Supabase and should be deleted in Dashboard. | **PASS** (code/deployed; live 429 burst test blocked by Auth SMTP) |
| **Edge-02: CORS, HTML Escaping & Error Hygiene** | Wildcard CORS, raw `String(err)` leaks, arbitrary HTML in `send-email`. | Missing shared security helper. | `buildCorsHeaders`, `escapeHtml`, `ALLOWED_TYPES` in `_shared/security.ts` and `send-email`/`pet-reflection`/`delete-account`. | **Deployed** (`send-email` v7, `pet-reflection` v6, `delete-account` v1) | `tests/security.test.mjs` (`5/5`), `src/__tests__/security.test.js` (`2/2`), unauthenticated `POST` to `delete-account` returned `401`. | **PASS** |
| **DB-01: Privacy `DELETE` RLS Policies** | `20261221010000_privacy_delete_policies.sql` was not applied to live DB. | Migration existed only locally. | Applied `privacy_delete_policies` migration via Supabase MCP. | **Deployed** (`20261221134808`) | `SELECT tablename, policyname, cmd FROM pg_policies WHERE cmd = 'DELETE'` confirmed `DELETE` policies on `user_profiles`, `daily_activity_logs`, `morning_reflections`. | **PASS** |
| **DB-02: Two-User RLS Isolation & E2E Deletion** | Live cross-user isolation and E2E deletion unverified. | Blocked by Resend sandbox SMTP on `signUp`. | `delete-account` v1 deployed; `DELETE` RLS policies applied. | **Deployed** | `anon` read on `user_profiles` returned `0` rows (`PASS`); live User A vs User B and E2E `delete-account` remain **NOT TESTED** until SMTP allows test sign-ups. | **PARTIAL** |
| **FE-01: Logout `localStorage` Cleanup** | `signOut()` left `sorai_v3_accounts` (personal/financial data) and `sessionStorage` on shared devices. | `signOut()` only cleared `sorai_v3_active_email`. | Updated `signOut()` in `src/context/AppContext.jsx` to remove `ACCOUNTS_KEY` and call `sessionStorage.clear()`, preserving theme preference. | **Deployed** (`02f53ea` on Vercel) | Verified in `AppContext.jsx` and live Vercel `dpl_GyZQD6QDVYUdCQtYH7VTQgczzL9L` (`localStorage` `[]` on initial load). | **PASS** |
| **FE-02: Vercel Sync, A11y & Privacy UI** | Live site (`3e92dc1`) lacked `PrivacyModal`, `PasswordResetModal`, `ErrorBoundary`, and form `id`/`name`/`htmlFor`. | Changes were not pushed/deployed; `Auth.jsx` inputs lacked `id`/`name`/`htmlFor`. | Added `id`/`name`/`htmlFor`/`autoComplete` in `Auth.jsx`; pushed `02f53ea` to `main`. | **Deployed** (`dpl_GyZQD6QDVYUdCQtYH7VTQgczzL9L` `READY`) | Live Chrome DevTools check on `https://aisor.vercel.app`: `0` console errors, `17/17` HTTP 200, `Privacy Notice & Terms` + `18+` checkbox live, `PrivacyModal` opens with `role="dialog"` and closes on `Escape`, mobile (`390×844`) & desktop (`1280×800`) zero horizontal overflow. | **PASS** |

---

## Build, Dependency & Test Verification (After Final Edit)

- **`npm test`:** **PASS** — `tests/security.test.mjs` (`5/5` passed) + Vitest `src/__tests__/` (`11/11` passed: `security.test.js` 2/2, `sync.test.js` 4/4, `helpers.test.js` 5/5).
- **`npm run build`:** **PASS** — `vite build` transformed 145 modules into `dist/` in 10.40s.
- **`npm audit --omit=dev`:** **PASS** — `found 0 vulnerabilities`.
- **`npm run lint`:** **NOT APPLICABLE / NOT TESTED** — No ESLint script in `package.json`.

---

## Exact Manual Dashboard Actions Required Before Launch

1. **Resend + Supabase Auth SMTP:** Verify a custom domain (e.g., `sorai.app`) in Resend, update Supabase Auth -> SMTP Settings (`Sender email` + `RESEND_API_KEY` password), and update `RESEND_FROM_EMAIL` secret for Edge Functions.
2. **Supabase Auth Security:** In Supabase Dashboard -> Authentication -> Providers -> Email / Security:
   - Enable **Leaked Password Protection** (HaveIBeenPwned).
   - Set **Minimum password length** to **12**.
3. **Clean Up Legacy `daily-news` Edge Function:** Delete `daily-news` (v4) in Supabase Dashboard -> Edge Functions since the News Briefs module was removed from the application.
4. **Re-run Live E2E Verification:** Once SMTP is updated, run the two-user sign-up, confirmation email, rate-limit `429`, data export, and `delete-account` E2E verification.
