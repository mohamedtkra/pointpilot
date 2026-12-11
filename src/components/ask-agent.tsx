"use client";

import { Bot, Info, Loader2, Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { useWallet } from "@/lib/wallet";
import { Badge, Button, Card } from "./ui";

const MAX_CHARS = 280;
const DAILY_LIMIT = 5;
const EXAMPLES = [
  "Where can 2 of us fly in business in May with my points from New York?",
  "Which week in July is cheapest from Washington to Ouagadougou?",
  "Is it worth using Aeroplan points from Toronto to Tokyo in April?",
];
const TOOL_LABEL: Record<string, string> = {
  search_trip: "Compared points and cash",
  best_dates: "Checked the cheapest dates",
  transfer_partners: "Looked up transfer partners",
};

type Exchange = { question: string; answer?: string; error?: string; toolsUsed?: string[]; sampleData?: boolean };

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, opts: Record<string, unknown>) => string; reset: (id?: string) => void };
  }
}

/** Counts today's questions in this browser so people see their limit; the server enforces it. */
function usedToday(): number {
  try {
    const raw = JSON.parse(window.localStorage.getItem("pp.agent.usage") ?? "{}") as { day?: string; count?: number };
    return raw.day === new Date().toISOString().slice(0, 10) ? raw.count ?? 0 : 0;
  } catch {
    return 0;
  }
}
function recordUse(count: number) {
  try {
    window.localStorage.setItem("pp.agent.usage", JSON.stringify({ day: new Date().toISOString().slice(0, 10), count }));
  } catch {
    // ignore
  }
}

export function AskAgent() {
  const { balances } = useWallet();
  const [question, setQuestion] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<Exchange[]>([]);
  const [used, setUsed] = useState(0);
  const [token, setToken] = useState<string | undefined>();
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => setUsed(usedToday()), []);

  // Cloudflare Turnstile human check, only when configured.
  useEffect(() => {
    if (!siteKey || !widget.current) return;
    const render = () => {
      if (widget.current && window.turnstile && !widgetId.current) {
        widgetId.current = window.turnstile.render(widget.current, { sitekey: siteKey, callback: setToken, "expired-callback": () => setToken(undefined) });
      }
    };
    if (window.turnstile) return render();
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = render;
    document.head.appendChild(script);
  }, [siteKey]);

  const remaining = Math.max(0, DAILY_LIMIT - used);

  async function ask(text: string) {
    const q = text.trim();
    if (q.length < 8 || busy || remaining === 0) return;
    setBusy(true);
    setQuestion("");
    setHistory((h) => [...h, { question: q }]);
    track("agent_asked", { length: q.length });
    const started = Date.now();
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: q, balances, website: honeypot, turnstileToken: token }),
      });
      const body = await res.json();
      if (!res.ok) {
        if (res.status === 429) track("agent_limited", {});
        throw new Error(body.error ?? "The assistant couldn't answer right now.");
      }
      setHistory((h) => [...h.slice(0, -1), { question: q, answer: body.answer, toolsUsed: body.toolsUsed, sampleData: body.sampleData }]);
      const next = usedToday() + 1;
      recordUse(next);
      setUsed(next);
      track("agent_answered", { tools: (body.toolsUsed ?? []).length, latency_ms: Date.now() - started });
    } catch (error) {
      setHistory((h) => [...h.slice(0, -1), { question: q, error: (error as Error).message }]);
    } finally {
      setBusy(false);
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
      setToken(undefined);
    }
  }

  return (
    <div className="grid gap-5">
      <div>
        <Badge tone="brand"><Sparkles className="size-3" aria-hidden /> AI assistant · beta</Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Ask PointPilot</h1>
        <p className="mt-2 text-muted">
          Ask about routes, dates and how to use your points. The assistant only uses PointPilot&apos;s own price and transfer data. It
          can&apos;t book or log in anywhere.
        </p>
      </div>

      <p className="flex items-start gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm text-muted">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          You&apos;re chatting with an AI. Answers can be wrong and prices are estimates, so confirm before you transfer points. Your
          question and points balances are sent to Anthropic to answer it. Limit: {DAILY_LIMIT} questions a day.{" "}
          <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>
        </span>
      </p>

      {history.length === 0 && (
        <div className="grid gap-2 sm:grid-cols-3">
          {EXAMPLES.map((e) => (
            <button
              key={e}
              onClick={() => setQuestion(e)}
              className="rounded-2xl border border-border bg-surface p-3 text-left text-sm shadow-card hover:border-brand/40"
            >
              {e}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-4" aria-live="polite">
        {history.map((x, i) => (
          <div key={i} className="grid gap-2">
            <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-sm text-white">{x.question}</p>
            <Card className="rise max-w-[92%] p-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Bot className="size-4 text-brand" aria-hidden /> PointPilot AI
              </p>
              {x.answer ? (
                <>
                  <p className="whitespace-pre-line text-[15px] leading-relaxed">{x.answer}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(x.toolsUsed ?? []).map((t, j) => <Badge key={j}>{TOOL_LABEL[t] ?? t}</Badge>)}
                    {x.sampleData && <Badge tone="warn">Sample prices</Badge>}
                  </div>
                </>
              ) : x.error ? (
                <p className="text-sm font-medium text-bad" role="alert">{x.error}</p>
              ) : (
                <p className="flex items-center gap-2 text-sm text-muted"><Loader2 className="size-4 animate-spin" aria-hidden /> Checking prices…</p>
              )}
            </Card>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(question);
        }}
        className="sticky bottom-3 grid gap-2 rounded-2xl border border-border bg-surface p-3 shadow-card"
      >
        <label htmlFor="agent-q" className="sr-only">Your question</label>
        <textarea
          id="agent-q"
          rows={2}
          maxLength={MAX_CHARS}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void ask(question);
            }
          }}
          placeholder={remaining ? "Where can my points take me in May?" : "You've used today's questions. Come back tomorrow."}
          disabled={remaining === 0}
          className="w-full resize-none bg-transparent px-1 text-[15px] placeholder:text-muted/70 focus:outline-none"
        />
        {/* Honeypot: hidden from people, filled in by naive bots. */}
        <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} name="website" />
        {siteKey && <div ref={widget} />}
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted">
            {question.length}/{MAX_CHARS} · {remaining} question{remaining === 1 ? "" : "s"} left today
          </span>
          <Button type="submit" disabled={busy || question.trim().length < 8 || remaining === 0 || (!!siteKey && !token)} className="h-10">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />} Ask
          </Button>
        </div>
      </form>
    </div>
  );
}
