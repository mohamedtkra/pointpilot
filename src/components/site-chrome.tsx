"use client";

import clsx from "clsx";
import { Navigation } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { hasGpc, initAnalytics, isOptedOut, setOptOut } from "@/lib/analytics";

const NAV = [
  { href: "/", label: "Search" },
  { href: "/ask", label: "Ask AI" },
  { href: "/wallet", label: "My points" },
  { href: "/how-we-rank", label: "How it works" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight" aria-label="PointPilot home">
          <span className="grid size-8 place-items-center rounded-lg bg-brand text-white">
            <Navigation className="size-4" aria-hidden />
          </span>
          <span className="text-[17px]">PointPilot</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 overflow-x-auto">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" || pathname === "/results" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sm:px-3",
                  active ? "bg-brand-soft text-brand" : "text-muted hover:text-text",
                  item.href === "/how-we-rank" && "hidden sm:inline-flex",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>PointPilot prototype. Prices are estimates; always confirm on the airline&apos;s site before transferring points.</p>
        <div className="flex gap-4">
          <Link href="/how-we-rank" className="hover:text-text">How we rank</Link>
          <Link href="/privacy" className="hover:text-text">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}

/** Privacy notice with one-click opt-out (US and Canada prototype). Hidden when the browser sends GPC. */
export function PrivacyNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    initAnalytics();
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem("pp.notice.dismissed") === "1";
    } catch {
      dismissed = false;
    }
    setVisible(!dismissed && !hasGpc() && !!process.env.NEXT_PUBLIC_POSTHOG_KEY);
  }, []);

  if (!visible) return null;

  const close = (optOut: boolean) => {
    setOptOut(optOut || isOptedOut());
    try {
      window.localStorage.setItem("pp.notice.dismissed", "1");
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div role="region" aria-label="Privacy notice" className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-xl rounded-2xl border border-border bg-surface p-4 shadow-card sm:inset-x-auto sm:right-4">
      <p className="text-sm text-muted">
        We use privacy-friendly analytics to improve PointPilot. No ads, no selling data, and inputs are masked.{" "}
        <Link href="/privacy" className="font-medium text-brand underline-offset-2 hover:underline">Learn more</Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => close(false)} className="h-9 rounded-lg bg-brand px-3 text-sm font-semibold text-white">Got it</button>
        <button onClick={() => close(true)} className="h-9 rounded-lg px-3 text-sm font-semibold text-muted hover:text-text">Opt out</button>
      </div>
    </div>
  );
}
