import { createClient } from "jsr:@supabase/supabase-js@2";

const DEFAULT_ALLOWED_ORIGINS = [
  "https://aisor.vercel.app",
  "https://sorai-neon.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "capacitor://localhost",
  "http://localhost",
];

function getAllowedOrigins(): string[] {
  const extra = (Deno.env.get("ALLOWED_ORIGINS") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return [...DEFAULT_ALLOWED_ORIGINS, ...extra];
}

export function buildCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") || "";
  const allowed = getAllowedOrigins();
  const allowOrigin = allowed.includes(origin) ? origin : DEFAULT_ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

export function escapeHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeHttpUrl(rawUrl: unknown): string {
  const s = String(rawUrl ?? "").trim();
  if (!s) return "";
  try {
    const u = new URL(s);
    if (u.protocol === "https:" || u.protocol === "http:") {
      return u.toString();
    }
    return "";
  } catch {
    return "";
  }
}

/**
 * Atomic, fail-closed per-user and global daily rate limiter backed by Postgres RPC.
 * Always derives userId from verified JWT (never from request body).
 */
export async function consumeRateLimit(
  supabaseUrl: string,
  serviceRoleKey: string,
  userId: string,
  action: string,
  userLimit: number,
  globalLimit: number
): Promise<boolean> {
  if (!supabaseUrl || !serviceRoleKey || !userId || !action) {
    return false;
  }
  try {
    const admin = createClient(supabaseUrl, serviceRoleKey);
    const { data, error } = await admin.rpc("consume_rate_limit", {
      p_user_id: userId,
      p_action: action,
      p_user_limit: userLimit,
      p_global_limit: globalLimit,
    });
    if (error) {
      console.error("Rate limit RPC error:", error.message);
      return false;
    }
    return data === true;
  } catch (err) {
    console.error("Rate limit unexpected error:", err);
    return false;
  }
}
