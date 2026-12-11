import { NextResponse } from "next/server";
import { z } from "zod";
import { AGENT_LIMITS, askAgent } from "@/lib/agent";
import { guard, takeAgentBudget } from "@/lib/guard";
import { BalanceSchema } from "@/lib/search";

export const runtime = "nodejs";
export const maxDuration = 30;

const Body = z.object({
  question: z.string().trim().min(8).max(AGENT_LIMITS.questionMaxChars),
  balances: z.array(BalanceSchema).max(30).default([]),
  homeAirport: z.string().length(3).optional(),
  /** Hidden form field: people leave it empty, simple bots fill it in. */
  website: z.string().max(0).optional(),
  turnstileToken: z.string().max(4096).optional(),
});

/** Cloudflare Turnstile bot check; enforced only when TURNSTILE_SECRET_KEY is set. */
async function humanCheckPassed(token: string | undefined, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form, signal: AbortSignal.timeout(5000) });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const blocked = guard(request, "agent");
  if (blocked) {
    if (blocked.status === 429) {
      return NextResponse.json(
        { error: "You've reached today's limit for questions (5 a day, 2 a minute). Regular search still works." },
        { status: 429 },
      );
    }
    return blocked;
  }

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: `Ask a question between 8 and ${AGENT_LIMITS.questionMaxChars} characters.` }, { status: 400 });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "The assistant isn't available right now. Regular search still works." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  if (!(await humanCheckPassed(parsed.data.turnstileToken, ip))) {
    return NextResponse.json({ error: "Please complete the human check and try again." }, { status: 403 });
  }
  if (!takeAgentBudget()) {
    return NextResponse.json({ error: "The assistant has reached its daily limit. Please try again tomorrow." }, { status: 429 });
  }

  const started = Date.now();
  try {
    const result = await askAgent(parsed.data);
    return NextResponse.json({ ...result, latencyMs: Date.now() - started });
  } catch (error) {
    console.error("agent failed", error);
    return NextResponse.json({ error: "The assistant couldn't answer right now. Please try again later." }, { status: 502 });
  }
}
