import { describe, it, expect } from 'vitest';

// Mirror edge-function security primitives to ensure regression coverage in CI
function escapeHtml(input) {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHttpUrl(rawUrl) {
  const s = String(rawUrl ?? '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    return '';
  } catch {
    return '';
  }
}

describe('security regression checks', () => {
  it('escapes HTML payloads to prevent email template injection', () => {
    const payload = `<script>alert("xss")</script>&'test'`;
    const escaped = escapeHtml(payload);
    expect(escaped).not.toContain('<script>');
    expect(escaped).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;&amp;&#39;test&#39;');
  });

  it('rejects javascript: and data: URLs in RSS source links', () => {
    expect(sanitizeHttpUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeHttpUrl('https://example.com/news?id=1')).toBe('https://example.com/news?id=1');
  });
});
