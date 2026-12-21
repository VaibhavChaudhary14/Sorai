import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { sanitizeHttpUrl } from "../_shared/security.ts";

const ALLOWED_ORIGINS = new Set([
  "https://aisor.vercel.app",
  "https://sorai-neon.vercel.app",
  "http://localhost:5173",
  "http://localhost:4173",
  "capacitor://localhost",
  "http://localhost",
]);

function getCorsHeaders(req: Request) {
  const origin = req.headers.get("Origin") || "";
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "https://aisor.vercel.app";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

const RSS_FEEDS: Record<string, { url: string; source: string }[]> = {
  "AI & Tech": [
    { url: "https://hnrss.org/frontpage?count=5", source: "Hacker News" },
    { url: "https://techcrunch.com/category/artificial-intelligence/feed/", source: "TechCrunch" },
  ],
  Design: [
    { url: "https://www.smashingmagazine.com/feed/", source: "Smashing Mag" },
  ],
  Startups: [
    { url: "https://techcrunch.com/category/startups/feed/", source: "TechCrunch" },
  ],
  Finance: [
    { url: "https://feeds.bbci.co.uk/news/business/rss.xml", source: "BBC Business" },
  ],
  Science: [
    { url: "https://www.sciencedaily.com/rss/top/science.xml", source: "ScienceDaily" },
  ],
  Culture: [
    { url: "https://aeon.co/feed.rss", source: "Aeon" },
  ],
  Productivity: [
    { url: "https://lifehacker.com/feed/rss", source: "Lifehacker" },
  ],
  Wellness: [
    { url: "https://www.health.harvard.edu/blog/feed", source: "Harvard Health" },
  ],
};

function stripXml(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function extractJsonArray(raw: string) {
  const cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/```json\s*/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) return [];
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function fetchRssItems(url: string, source: string, category: string) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "SoraiDailyBriefs/1.0" },
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const xml = await res.text();
    const items: { category: string; title: string; source: string; source_url: string; snippet: string }[] = [];
    const itemMatches = xml.match(/<(item|entry)\b[^>]*>[\s\S]*?<\/\1>/gi) || [];
    for (const block of itemMatches.slice(0, 3)) {
      const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const linkMatch =
        block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i) ||
        block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
      const descMatch =
        block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) ||
        block.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i);
      const title = stripXml(titleMatch?.[1] || "").slice(0, 140);
      const link = sanitizeHttpUrl(stripXml(linkMatch?.[1] || "").slice(0, 400));
      const snippet = stripXml(descMatch?.[1] || "").slice(0, 500);
      if (title && title.length > 8) {
        items.push({ category, title, source, source_url: link, snippet });
      }
    }
    return items;
  } catch {
    return [];
  }
}

async function summarizeWithNvidia(
  rawItems: { category: string; title: string; source: string; source_url: string; snippet: string }[],
  nvidiaKey: string
) {
  if (!rawItems.length || !nvidiaKey) return [];
  const prompt = `Summarize each news item into two crisp, engaging, factual briefs:
- short30: strictly 22-30 words, clear and punchy.
- short60: strictly 48-60 words, informative with key takeaway.
Return ONLY a valid JSON array of objects with keys: index (number), title (clean headline <= 85 chars), short30, short60.
Items:
${JSON.stringify(rawItems.map((it, idx) => ({ index: idx, category: it.category, title: it.title, snippet: it.snippet })))}`;

  const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${nvidiaKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "nvidia/nemotron-3-ultra-550b-a55b",
      messages: [
        { role: "system", content: "You are a concise news editor. Output only valid JSON." },
        { role: "user", content: prompt },
      ],
      temperature: 0.4,
      top_p: 0.95,
      max_tokens: 2048,
      chat_template_kwargs: { enable_thinking: false },
    }),
  });
  if (!res.ok) return [];
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || "[]";
  return extractJsonArray(text);
}

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);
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
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const nvidiaKey = Deno.env.get("NVIDIA_LLM_API_KEY") || "";

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();
    if (authErr || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);

    const body = await req.json().catch(() => ({}));
    const requestedCats: string[] = Array.isArray(body.categories) && body.categories.length
      ? body.categories.filter((c: unknown) => typeof c === "string" && c in RSS_FEEDS)
      : Object.keys(RSS_FEEDS);

    const today = new Date().toISOString().slice(0, 10);

    const { data: existing } = await admin
      .from("news_briefs")
      .select("id, published_date, category, title, source, source_url, short30, short60")
      .eq("published_date", today)
      .in("category", requestedCats)
      .order("created_at", { ascending: false });

    const existingCats = new Set((existing || []).map((r) => r.category));
    const missingCats = requestedCats.filter((c) => !existingCats.has(c));

    if (missingCats.length === 0 && existing && existing.length > 0) {
      return new Response(JSON.stringify({ briefs: existing, cached: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const feedPromises = missingCats.flatMap((cat) =>
      (RSS_FEEDS[cat] || []).map((f) => fetchRssItems(f.url, f.source, cat))
    );
    const fetchedNested = await Promise.all(feedPromises);
    const rawItems = fetchedNested.flat().slice(0, 16);

    const summaries = await summarizeWithNvidia(rawItems, nvidiaKey);
    const summaryMap = new Map<number, { title?: string; short30?: string; short60?: string }>();
    for (const s of summaries) {
      if (typeof s?.index === "number") summaryMap.set(s.index, s);
    }

    const toInsert = rawItems.map((item, idx) => {
      const s = summaryMap.get(idx);
      const fallback30 = (item.snippet || item.title).split(/\s+/).slice(0, 28).join(" ");
      const fallback60 = (item.snippet || item.title).split(/\s+/).slice(0, 55).join(" ");
      return {
        id: `rss_${today}_${idx}_${item.category.replace(/[^a-z0-9]/gi, "").toLowerCase()}`,
        published_date: today,
        category: item.category,
        title: (s?.title || item.title).slice(0, 120),
        source: item.source,
        source_url: item.source_url,
        short30: s?.short30 || fallback30,
        short60: s?.short60 || fallback60,
      };
    });

    if (toInsert.length > 0) {
      await admin.from("news_briefs").upsert(toInsert, { onConflict: "id" });
    }

    const combined = [...(existing || []), ...toInsert];
    return new Response(JSON.stringify({ briefs: combined, cached: false }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Failed to load daily briefs" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
