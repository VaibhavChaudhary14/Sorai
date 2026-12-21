# Sorai Incident Response & Rollback Runbook

Target production URL: `https://aisor.vercel.app`
Hosting: Vercel (Hobby plan) — project `sorai` (`prj_lvRnsykj3OapjntQAQS8jUSMs9DR`)
Backend: Supabase (`hfkjhflzkaedmlchmitn`) — Auth, Postgres with RLS, and Edge Functions
Mobile: Capacitor 6 Android APK built by GitHub Actions (`.github/workflows/build-apk.yml`)

## 1. Severity Levels & Escalation

| Severity | Examples | Response Target | Owner |
| --- | --- | --- | --- |
| SEV-1 | Site down, Auth broken, data exposure / RLS leak | Immediate (< 15 min) | Project owner (`VaibhavChaudhary14`) |
| SEV-2 | Sync failing, Edge Function errors, visual regression blocking core tab | Same day (< 4 hr) | Project owner |
| SEV-3 | Minor UI bug, non-blocking warning, typo | Next release | Project owner |

### Status & Communication Channels
- **Vercel Status:** https://www.vercel-status.com
- **Supabase Status:** https://status.supabase.com
- **Repo Issues:** https://github.com/VaibhavChaudhary14/Sorai/issues
- **User Updates:** Post brief status note on the GitHub repository or release page during SEV-1/SEV-2 outages.

## 2. Rollback & Promotion Procedures (Vercel)

### Instant Rollback (zero rebuild)
1. Open **Vercel Dashboard → `sorai` → Deployments**.
2. Find the last known-good `Production` deployment.
3. Click **`…` → Instant Rollback** (or **Promote to Production**).
4. Verify `https://aisor.vercel.app` loads cleanly in a private browser window with zero console errors.

### Git-Based Revert
```powershell
git log -n 5 --oneline
git revert <bad-commit-sha>
git push origin main
```
Pushing to `main` triggers both Vercel production deployment and the GitHub Actions APK build.

### Staging & Preview Checks
- Push feature work to a non-`main` branch first to inspect the Vercel Preview deployment (`ssoProtection` restricts preview URLs to team members).
- Confirm `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are set for both **Production** and **Preview**.

## 3. Security & WAF Incident Actions (Hobby Plan)

- **Bot spike or scraping:** Verify Vercel Firewall `managedRules.bot_protection` stays set to `challenge`. Add abusive IPs under **Firewall → IP Blocking** (Hobby limit: 10 IP blocks, 3 custom rules).
- **Exposed key:** Rotate immediately in **Supabase Dashboard → Project Settings → API**, update Vercel env vars, and redeploy. Never place `service_role` or `GEMINI_API_KEY` in `VITE_*` variables.
- **Database / RLS leak:** Disable affected table policies or revoke grants in Supabase SQL Editor first, then ship the corrected migration.

## 4. Supabase & Android Checks

- **Supabase outages / errors:** Check **Supabase Dashboard → Logs → Auth / Postgres / Edge Functions**.
- **Android APK rollback:** Download the previous `Sorai-Debug-APK` artifact from **GitHub → Actions → Build Android APK**. Remember to bump `versionCode` in `android/app/build.gradle` before distributing new installs.

## 5. Post-Incident Review

Within 48 hours of any SEV-1 or SEV-2 incident, record:
1. Start time, detection time, resolution time.
2. Root cause and affected component (Vercel, Supabase, Edge Function, client code).
3. Fix applied and one concrete preventive change (test, CSP rule, WAF rule, or alert).
