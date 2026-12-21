# Sorai — Phase 2: Production Verification, Security Validation & Reliability Report

**Audit Date:** December 21, 2026  
**Target Production URL:** `https://aisor.vercel.app` (Vercel project `sorai` / `prj_lvRnsykj3OapjntQAQS8jUSMs9DR`)  
**Target Supabase Project:** `Sorai` (`hfkjhflzkaedmlchmitn`)  
**Local Git HEAD:** `351ef40` (+ uncommitted `package.json` & `src/__tests__/*`)  
**Live Vercel Production Commit:** `3e92dc1` (behind local `HEAD`)

---

## Launch Decision: **NOT READY**

Sorai has made strong progress on code-level remediation, but live production verification uncovered **P0 blockers** that prevent an unrestricted public launch:

1. **Email sign-up fails in live Supabase Auth** with `"Error sending confirmation email"` (likely stale Resend SMTP password after key rotation or unverified sender/recipient domain in Supabase Auth SMTP settings).
2. **Leaked Password Protection is disabled** in live Supabase Auth (`auth_leaked_password_protection` advisor warning).
3. **Server-side minimum password length is 6 characters**, not 12 (`signUp` with 5 chars rejected with `"Password should be at least 6 characters."`; 12-char check exists only in frontend HTML).
4. **Deployed `daily-news` (v4) and `send-email` (v6) lack per-user rate limiting** against `edge_rate_limits` (allowing authenticated callers to trigger unbounded RSS/NVIDIA LLM calls or Resend emails).
5. **Privacy `DELETE` RLS policies are not applied** in live Postgres (`20261221010000_privacy_delete_policies.sql` is missing from `supabase_migrations`), and **Vercel production (`3e92dc1`) is behind local `HEAD` (`351ef40`)**, so the live site lacks Privacy/Terms UI, Data Export, Account Deletion UI, and `PASSWORD_RECOVERY` handling.

---

## 1. Current Deployment Status

| Component | Local State | Live Production State | Status | Evidence / Drift |
|---|---|---|---|---|
| **Vercel Frontend** | Commit `351ef40` + `src/__tests__/*` | Commit `3e92dc1` (`dpl_BdWRsL62ggoVKX23upmKc73Ci4FQ`) | **FAIL** | Live site missing `PrivacyModal`, `PasswordResetModal`, `exportUserData`, `deleteUserAccount`, `ErrorBoundary`, and zoomable viewport. |
| **Vercel Env Vars** | `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) | Same 2 plain env vars (`securityIssues: []`) | **PASS** | `filter_project_envs` confirmed zero LLM/Resend secrets in Vercel. |
| **DB Migration: `init_sorai`** | `20261221000000_init_sorai.sql` | Tables exist with RLS enabled | **PARTIAL** | Tables exist, but `init_sorai` is not listed in `list_migrations`. |
| **DB Migration: `security_hardening`** | `20261221010000_security_hardening.sql` | Applied (`20261221133705`) | **PASS** | `edge_rate_limits`, `audit_logs`, consent columns, and `rls_auto_enable()` revoke verified via SQL. |
| **DB Migration: `privacy_delete_policies`** | `20261221010000_privacy_delete_policies.sql` | **Not applied** | **FAIL** | `pg_policies` shows 0 `DELETE` policies on `user_profiles`, `daily_activity_logs`, `morning_reflections`, `audit_logs`. |
| **Edge Function: `daily-news`** | Local + JWT check | Active v4, `verify_jwt: false` (checks JWT in code) | **PARTIAL** | Unauthenticated POST returns `401`, but **no `checkRateLimit` call** in deployed v4. |
| **Edge Function: `pet-reflection`** | Local | Active v5, `verify_jwt: true` | **PARTIAL** | Has `checkRateLimit(..., 15)`, but fails open (`catch { return true; }`). |
| **Edge Function: `send-email`** | Local | Active v6, `verify_jwt: true` | **PARTIAL** | HTML escaping + template allowlist active, but **no `checkRateLimit` call** in deployed v6. |
| **Edge Function: `delete-account`** | Local | Active v1, `verify_jwt: true` | **PASS** | Unauthenticated POST returns `401`; uses `admin.auth.admin.deleteUser(user.id)`. |

---

## 2. Verified Security Controls

- **Row-Level Security Enabled:** **PASS** — `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public'` confirmed `rowsecurity: true` on all 6 tables (`audit_logs`, `daily_activity_logs`, `edge_rate_limits`, `morning_reflections`, `news_briefs`, `user_profiles`).
- **`rls_auto_enable()` Permissions:** **PASS** — `pg_proc` query confirmed `prosecdef: true` and `anon_exec: false`, `auth_exec: false`, `public_exec: false`.
- **Client Bundle Secret Hygiene:** **PASS** — `tests/security.test.mjs` and `.env` / Vercel env inspection confirmed zero LLM, Resend, or `service_role` keys in client code or `VITE_*` variables.
- **Vercel WAF & Preview Protection:** **PASS** — `get_project` confirmed `ssoProtection.enabled: true` (`all_except_custom_domains`); `HEAD https://aisor.vercel.app` from PowerShell returned `429 Too Many Requests` (bot protection active).

---

## 3. Authentication Findings

| Check | Status | Evidence |
|---|---|---|
| Server-side min password length (12 chars) | **FAIL** | Live `signUp` with `"12345"` returned `"Password should be at least 6 characters."` (server enforces 6, not 12). |
| Leaked Password Protection | **FAIL** | `get_advisors(type="security")` returned `WARN: auth_leaked_password_protection` ("Leaked password protection is currently disabled."). |
| Email sign-up & confirmation delivery | **FAIL** | Live `signUp` with valid email & 18-char password returned `"Error sending confirmation email"`. |
| Password recovery end-to-end | **PARTIAL** | `PASSWORD_RECOVERY` + `PasswordResetModal` implemented locally in `AppContext.jsx`/`App.jsx`, **not deployed** to Vercel (`3e92dc1`) and blocked by SMTP error on live test. |
| Logout session invalidation (`localStorage`) | **FAIL** | `signOut()` in `AppContext.jsx` clears `sorai_v3_active_email` and calls `supabase.auth.signOut()`, **but leaves `sorai_v3_accounts` and `sessionStorage` intact** on shared devices. |
| Anonymous access blocked | **PASS** | Live `anon` query to `user_profiles` returned `0` rows. |
| OAuth callback / Reset link single-use / Rate limits | **NOT TESTED** | Blocked from live E2E verification by SMTP failure and unconfigured interactive OAuth test account. |

**`localStorage` Security Review:**
- Keys used by Sorai: `sorai_v3_accounts` (full `app_state` including email, habits, transactions/budgets, trips, check-in mood/notes), `sorai_v3_active_email`, and Supabase's `sb-hfkjhflzkaedmlchmitn-auth-token` (JWT session).
- **Risk:** On shared devices, `signOut()` does not purge `sorai_v3_accounts`, leaving cached personal/financial data readable in `localStorage`. In `localStorage` fallback mode (when Supabase env vars are absent), `signIn()` does not verify passwords.

---

## 4. RLS Test Results

- **Anonymous Read Isolation:** **PASS** — `anon.from('user_profiles').select('user_id').limit(1)` returned `0` rows.
- **Policy Inspection (`pg_policies`):**
  - `user_profiles`, `daily_activity_logs`, `morning_reflections`: `SELECT`, `INSERT`, `UPDATE` policies all enforce `(( SELECT auth.uid() AS uid) = user_id)` for `{authenticated}`. **FAIL on `DELETE`**: zero `DELETE` policies exist in live Postgres.
  - `audit_logs`: `SELECT` and `INSERT` policies enforce `auth.uid() = user_id`.
  - `edge_rate_limits`: `SELECT` only (`auth.uid() = user_id`); writes require `service_role`.
  - `news_briefs`: `SELECT` public (`{anon,authenticated}`), writes restricted to `service_role`.
- **Cross-User Live Isolation (User A vs User B):** **NOT TESTED (Blocked)** — Live `signUp` for `User A` and `User B` failed with `"Error sending confirmation email"`.

---

## 5. Edge Function Security Results

| Function | JWT Auth | CORS Allowlist | Rate Limiting | HTML/URL/Error Hardening | Status |
|---|---|---|---|---|---|
| `daily-news` (v4) | `401` on unauth POST (in-code check; `verify_jwt: false`) | `aisor.vercel.app`, `sorai-neon.vercel.app`, `localhost` | **FAIL — None** | `sanitizeHttpUrl` + generic 500 | **FAIL** |
| `pet-reflection` (v5) | `verify_jwt: true` | `aisor.vercel.app`, `sorai-neon.vercel.app`, `localhost` | **PARTIAL** — 15/day, **fails open** on DB error, non-atomic read+upsert | `escapeHtml` + generic 500 | **PARTIAL** |
| `send-email` (v6) | `verify_jwt: true` | `aisor.vercel.app`, `localhost`, `capacitor://localhost` | **FAIL — None** | `escapeHtml` + `ALLOWED_TYPES` + generic 500 | **FAIL** |
| `delete-account` (v1) | `401` on unauth POST (`verify_jwt: true`) | `aisor.vercel.app`, `localhost`, `capacitor://localhost` | N/A (destructive self-delete) | Generic 500 | **PASS** |

---

## 6. Data Export & Account Deletion Results

- **Data Export (`exportUserData`):** **PARTIAL** — Implemented in local `AppContext.jsx` (downloads JSON of `profile`, `pet`, `habits`, `todos`, `transactions`, `eventGoals`, `trips`, `visions`, `dailyNotes`, `savedBriefs`, and logs `data_export` to `audit_logs`). Not deployed to live Vercel (`3e92dc1`) and not E2E-tested against live Supabase.
- **Account Deletion (`deleteUserAccount` + `delete-account`):** **PARTIAL** — `delete-account` Edge Function is deployed (v1, `verify_jwt: true`, returns `401` unauthenticated) and deletes `auth.users` via `service_role` (cascading to `user_profiles`, `daily_activity_logs`, `morning_reflections`, `edge_rate_limits`, `audit_logs`). End-to-end live user deletion was **NOT TESTED** because `signUp` failed on SMTP; client UI is not yet deployed to Vercel.

---

## 7. Privacy & Retention Findings

- **Privacy Notice & Consent:** **PARTIAL** — `PrivacyModal.jsx` and `Auth.jsx` consent checkbox (`18+` + Privacy/Terms) exist in local `351ef40`, but are **missing on live `https://aisor.vercel.app` (`3e92dc1`)**.
- **Consent Persistence:** `user_profiles` has `consent_accepted_at`, `age_confirmed`, and `privacy_version` columns in live Postgres (`20261221133705`).
- **Sensitive Data in Logs/Analytics:** Vercel Web Analytics and Speed Insights are enabled on web; no PII is sent to analytics.

---

## 8. Backup & Disaster Recovery

- **Status:** **NOT TESTED / PARTIAL**
- **Findings:** Supabase automated backup frequency, point-in-time recovery (PITR), and restoration have **not** been tested. [INCIDENT_RESPONSE.md](file:///d:/Projects/DoodleDaily/docs/INCIDENT_RESPONSE.md) documents Vercel instant rollback, git revert, and key rotation, but lacks RPO/RTO targets and a tested Supabase staging restore procedure.
- **Safe Staging Test Design:** Restore latest Supabase backup to a separate staging project (or `supabase db dump` -> staging), verify `user_profiles` row counts and RLS policies, and record actual restore duration as RTO.

---

## 9. Monitoring Readiness

- **Available Now:** Vercel Web Analytics + Speed Insights (`App.jsx`), Supabase Logs (Auth/Postgres/Edge Functions), and `audit_logs` table (once `351ef40` is deployed).
- **Missing:** Automated uptime alerting, Sentry/error tracking, AI spend/quota alerts (NVIDIA NIM), Resend bounce/quota alerts, and automated auth-failure spike alerts.
- **Recommended Low-Cost Setup:** UptimeRobot or Better Stack free tier (5-min ping on `https://aisor.vercel.app`), Sentry free tier (`@sentry/react` with `beforeSend` scrubbing PII), and NVIDIA/Resend billing/usage email alerts.

---

## 10. Browser & Mobile Test Results

- **Live Browser Check (`https://aisor.vercel.app` via Chrome DevTools):**
  - **Console & Network:** **PASS** — `0` console errors, `0` failed network requests (`17/17` returned `200 OK`).
  - **Mobile (390×844):** **PASS** — Fits viewport cleanly with zero overflow.
  - **Desktop (1280×800):** **FAIL** — Inner `no-scrollbar` container clips `Continue with Google` below the fold (`clientHeight: 674` vs `scrollHeight: 729`).
  - **DOM Accessibility:** **FAIL** — 2 DOM issues: `No label associated with a form field (count: 3)` and `A form field element should have an id or name attribute (count: 3)`.
  - **Privacy & Terms Link:** **FAIL** — Not present on live site (`3e92dc1`).
- **Playwright E2E Suite:** **NOT TESTED** — No Playwright suite installed.
- **Android / Capacitor Build:** **NOT TESTED** — `.github/workflows/build-apk.yml` exists, but APK was not built or run on an emulator/device in this audit.

---

## 11. Dependency & Build Quality Findings

- **`npm audit --omit=dev` (Production Runtime):** **PASS** — `0` vulnerabilities.
- **`npm audit` (Dev Tooling):** **FAIL (Accepted Risk)** — 11 dev-only vulnerabilities (`esbuild <=0.24.2`, `tar <=8.0.1`, `glob <=14.0.5`, `minimatch`) inside `vite@5` and `@capacitor/cli@6`. Upgrading requires breaking major jumps (`vite@8`, `@capacitor/cli@9`).
- **Automated Tests (`npm test`):** **PASS** — `tests/security.test.mjs` (`4/4` passed) + Vitest `src/__tests__/` (`12/12` passed across `sync.test.js`, `helpers.test.js`, `security.test.js`).
- **Production Build (`npm run build`):** **PASS** — `vite build` transformed 148 modules cleanly in 9.72s.
- **ESLint / CI Test Gate:** **NOT TESTED** — No ESLint config or `npm test` CI workflow exists.

---

## 12. Performance & Abuse Testing

- **Status:** **NOT TESTED** — Controlled load/concurrency tests against staging were not run (blocked by SMTP sign-up failure and absence of a dedicated staging environment).

---

## 13. Recommended Remediation (Ordered)

1. **[P0] Fix Supabase Auth SMTP:** Update Resend Custom SMTP password in Supabase Dashboard -> Authentication -> SMTP Settings with the rotated Resend key and verify sender domain.
2. **[P0] Enable Leaked Password Protection & 12-char Min Length:** In Supabase Dashboard -> Authentication -> Providers/Security, enable **Leaked Password Protection** and set **Minimum password length = 12**.
3. **[P0] Add Fail-Closed Atomic Rate Limiting to `daily-news`, `send-email`, and `pet-reflection`:** Enforce `edge_rate_limits` on `daily-news` (e.g., 10/day) and `send-email` (e.g., 10/day), set `daily-news` `verify_jwt: true`, and fail closed (`return false`) on rate-limit DB errors.
4. **[P1] Apply `20261221010000_privacy_delete_policies.sql` & Deploy Latest Frontend:** Push local `351ef40` + test/fix changes to `main` (triggering Vercel deploy) and deploy updated Edge Functions.
5. **[P1] Purge `sorai_v3_accounts` on `signOut()`:** Clear `ACCOUNTS_KEY` and `sessionStorage` on logout to protect shared-device privacy.
6. **[P1/P2] Fix Desktop Auth Clipping, Form `id`/`name`/`htmlFor` Accessibility, and Add Playwright + ESLint CI.**

---

## 14. Human / Legal Action Items

- **Supabase Dashboard:** Rotate/update Resend SMTP password, enable Leaked Password Protection, set server-side minimum password length to `12`, and configure daily backup verification.
- **Resend / NVIDIA:** Verify domain DNS (SPF/DKIM/DMARC) for `sorai.app` (replace `onboarding@resend.dev`) and set hard monthly spend/usage caps.
- **Legal Review:** Have counsel review [PrivacyModal.jsx](file:///d:/Projects/DoodleDaily/src/components/common/PrivacyModal.jsx) for DPDP Act 2025 (India) and GDPR compliance, including data grievance officer details and backup retention windows.
