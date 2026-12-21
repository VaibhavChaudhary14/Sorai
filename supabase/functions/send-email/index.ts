import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { buildCorsHeaders, consumeRateLimit, escapeHtml } from "../_shared/security.ts";

const ALLOWED_TYPES = new Set(["welcome", "signin", "update"]);

function buildTemplate(type: string, data: Record<string, unknown>) {
  const userName = escapeHtml(String(data.userName || "Friend").slice(0, 60));
  const petName = escapeHtml(String(data.petName || "Pip").slice(0, 40));
  const morningTime = escapeHtml(String(data.morningTime || "08:00").slice(0, 10));
  const provider = escapeHtml(String(data.provider || "email").slice(0, 30));

  if (type === "welcome") {
    return {
      subject: `🌼 Welcome to Sorai, ${userName}! (${petName} says hi)`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:2px solid #1e1e1e;border-radius:18px;background:#fffaf0;">
          <h2 style="margin:0 0 10px;">🌼 Welcome to Sorai, ${userName}!</h2>
          <p style="font-size:15px;line-height:1.5;">
            Your companion <strong>${petName}</strong> is all settled in and ready to cheer you on.
          </p>
          <p style="font-size:14px;line-height:1.5;">
            Every morning at <strong>${morningTime}</strong>, ${petName} will reflect on your previous day and share what to keep, improve, and drop.
          </p>
          <p style="font-size:12px;color:#666;margin-top:20px;">Signed up via ${provider}. Questions? Just hit reply.</p>
        </div>
      `,
    };
  }

  if (type === "signin") {
    const timeStr = escapeHtml(new Date().toUTCString());
    return {
      subject: `🔑 New sign-in to your Sorai account`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:2px solid #1e1e1e;border-radius:18px;background:#fffaf0;">
          <h2 style="margin:0 0 10px;">🔑 Welcome back, ${userName}!</h2>
          <p style="font-size:14px;line-height:1.5;">
            You just signed in to <strong>Sorai</strong> using <strong>${provider}</strong>.
          </p>
          <p style="font-size:13px;color:#444;background:#fff3d6;padding:10px 12px;border-radius:10px;border:1.5px solid #1e1e1e;">
            <strong>Time:</strong> ${timeStr}
          </p>
          <p style="font-size:12px;color:#666;margin-top:16px;">If this wasn't you, reset your password immediately or reply to this email.</p>
        </div>
      `,
    };
  }

  const title = escapeHtml(String(data.title || "What's New in Sorai").slice(0, 120));
  const bodyText = escapeHtml(String(data.message || "We shipped fresh improvements to your daily companion.").slice(0, 2000));
  return {
    subject: `✨ ${title}`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:2px solid #1e1e1e;border-radius:18px;background:#fffaf0;">
        <h2 style="margin:0 0 10px;">✨ ${title}</h2>
        <p style="font-size:15px;line-height:1.6;">${bodyText}</p>
        <p style="font-size:12px;color:#666;margin-top:20px;">- Sorai</p>
      </div>
    `,
  };
}

Deno.serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders(req);
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const resendKey = Deno.env.get("RESEND_API_KEY") || "";
    const fromEmail = Deno.env.get("RESEND_FROM_EMAIL") || "Sorai <onboarding@resend.dev>";
    const replyTo = Deno.env.get("RESEND_REPLY_TO") || "vaibhav14ry@gmail.com";

    if (!resendKey) {
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();

    if (authErr || !user?.email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const allowed = await consumeRateLimit(supabaseUrl, serviceRoleKey, user.id, "send_email", 10, 300);
    if (!allowed) {
      return new Response(JSON.stringify({ error: "Email rate limit reached" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const emailType = String(body.type || "");
    if (!ALLOWED_TYPES.has(emailType)) {
      return new Response(JSON.stringify({ error: "Invalid email template type" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const tpl = buildTemplate(emailType, body);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        reply_to: replyTo,
        to: [user.email],
        subject: tpl.subject,
        html: tpl.html,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("Resend API error:", res.status, data?.name || "", data?.message || "");
      return new Response(JSON.stringify({ error: "Failed to deliver email" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ sent: true, id: data?.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("send-email error:", err);
    return new Response(JSON.stringify({ error: "Failed to send email" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
