import { NextResponse } from "next/server";

/**
 * Abuse and cost protection for API routes.
 * - Same-origin check: blocks other websites from calling our API from a visitor's browser.
 * - Rate limits per IP: a sliding window in memory. Each server instance keeps its own counts,
 *   so this is a first line of defense; the hard cost ceiling is the spend limit set in the
 *   Anthropic console and the data providers' own quotas.
 */

type Bucket = "search" | "calendar" | "parse" | "recheck" | "agent";

const LIMITS: Record<Bucket, { perMinute: number; perDay: number }> = {
  search: { perMinute: 15, perDay: 300 },
  calendar: { perMinute: 8, perDay: 150 },
  parse: { perMinute: 8, perDay: 60 },
  recheck: { perMinute: 10, perDay: 100 },
  // The AI agent is the most expensive feature, so it gets the strictest limits.
  agent: { perMinute: 2, perDay: 5 },
};

const hits = new Map<string, number[]>();
let lastSweep = Date.now();

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, times] of hits) {
    const recent = times.filter((t) => now - t < 864e5);
    if (recent.length) hits.set(key, recent);
    else hits.delete(key);
  }
}

export function rateLimited(bucket: Bucket, ip: string, now = Date.now()): boolean {
  sweep(now);
  const key = `${bucket}:${ip}`;
  const times = (hits.get(key) ?? []).filter((t) => now - t < 864e5);
  const lastMinute = times.filter((t) => now - t < 60_000).length;
  const { perMinute, perDay } = LIMITS[bucket];
  if (lastMinute >= perMinute || times.length >= perDay) {
    hits.set(key, times);
    return true;
  }
  times.push(now);
  hits.set(key, times);
  return false;
}

function crossSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return true;
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host) {
    try {
      return new URL(origin).host !== host;
    } catch {
      return true;
    }
  }
  return false;
}

/** Returns an error response when the request should be refused, otherwise null. */
export function guard(request: Request, bucket: Bucket): NextResponse | null {
  if (crossSite(request)) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  if (rateLimited(bucket, clientIp(request))) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }
  return null;
}

/** Daily cap on AI calls per server instance; beyond it the app uses its rule-based fallbacks. */
const aiCalls = { day: "", count: 0 };
export function takeAiBudget(now = new Date()): boolean {
  const day = now.toISOString().slice(0, 10);
  if (aiCalls.day !== day) {
    aiCalls.day = day;
    aiCalls.count = 0;
  }
  const limit = Number(process.env.AI_DAILY_LIMIT) || 1500;
  if (aiCalls.count >= limit) return false;
  aiCalls.count++;
  return true;
}

/** Site-wide daily cap on agent questions per server instance (AGENT_DAILY_LIMIT, default 50). */
const agentCalls = { day: "", count: 0 };
export function takeAgentBudget(now = new Date()): boolean {
  const day = now.toISOString().slice(0, 10);
  if (agentCalls.day !== day) {
    agentCalls.day = day;
    agentCalls.count = 0;
  }
  const limit = Number(process.env.AGENT_DAILY_LIMIT) || 50;
  if (agentCalls.count >= limit) return false;
  agentCalls.count++;
  return true;
}
