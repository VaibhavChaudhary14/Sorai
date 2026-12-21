# Sorai Email Templates (Supabase Auth + Resend)

Paste the Auth templates below into **Supabase Dashboard > Authentication > Email Templates** after enabling **Resend Custom SMTP** (`smtp.resend.com`, port `465`, user `resend`, password `<RESEND_API_KEY>`).

---

## 1. Confirm Signup (Supabase Auth)
**Subject:** `🌼 Confirm your Sorai account`
```html
<div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:2px solid #1e1e1e;border-radius:18px;background:#fffaf0;">
  <h2 style="margin:0 0 10px;">🌼 Confirm your Sorai account</h2>
  <p style="font-size:15px;line-height:1.5;">Tap the button below to verify your email and meet your daily companion:</p>
  <p style="margin:20px 0;">
    <a href="{{ .ConfirmationURL }}" style="display:inline-block;padding:12px 22px;background:#ff6b5b;color:#1e1e1e;font-weight:bold;text-decoration:none;border:2px solid #1e1e1e;border-radius:999px;">
      Verify My Email →
    </a>
  </p>
  <p style="font-size:12px;color:#666;">If you didn't sign up for Sorai, you can safely ignore this email.</p>
</div>
```

---

## 2. Reset Password (Supabase Auth)
**Subject:** `🔐 Reset your Sorai password`
```html
<div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:2px solid #1e1e1e;border-radius:18px;background:#fffaf0;">
  <h2 style="margin:0 0 10px;">🔐 Reset your Sorai password</h2>
  <p style="font-size:15px;line-height:1.5;">We received a request to reset your password. Tap below to choose a new one:</p>
  <p style="margin:20px 0;">
    <a href="{{ .ConfirmationURL }}" style="display:inline-block;padding:12px 22px;background:#ffd84d;color:#1e1e1e;font-weight:bold;text-decoration:none;border:2px solid #1e1e1e;border-radius:999px;">
      Reset Password →
    </a>
  </p>
  <p style="font-size:12px;color:#666;">This link expires soon. If you didn't request a reset, ignore this message.</p>
</div>
```

---

## 3. Magic Link (Supabase Auth)
**Subject:** `✨ Your Sorai sign-in link`
```html
<div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:2px solid #1e1e1e;border-radius:18px;background:#fffaf0;">
  <h2 style="margin:0 0 10px;">✨ Sign in to Sorai</h2>
  <p style="font-size:15px;line-height:1.5;">Tap below to jump straight back into your Sorai world:</p>
  <p style="margin:20px 0;">
    <a href="{{ .ConfirmationURL }}" style="display:inline-block;padding:12px 22px;background:#5ce1b8;color:#1e1e1e;font-weight:bold;text-decoration:none;border:2px solid #1e1e1e;border-radius:999px;">
      Open Sorai →
    </a>
  </p>
</div>
```

---

## 4. Transactional Templates (Already live in `send-email` Edge Function)
- **`welcome`**: Sent on onboarding completion (Email or Google Auth).
- **`signin`**: Sent on every new sign-in (Email or Google Auth) with provider + UTC timestamp.
- **`update`**: Invoke `supabase.functions.invoke('send-email', { body: { type: 'update', title, message } })` for product announcements.
- **Morning Reflection Digest**: Sent by `pet-reflection` when `sendEmailDigest: true`.
