"use client";

import type { PostHog } from "posthog-js";

/**
 * The tracking plan: every event the app may send. track() only accepts these names,
 * so event names can't drift. No names, emails or exact balances are ever sent.
 */
export type EventName =
  | "trip_searched"
  | "trip_parsed"
  | "answer_viewed"
  | "search_failed"
  | "balances_entered"
  | "guide_started"
  | "guide_step_viewed"
  | "safety_check_passed"
  | "safety_check_failed"
  | "trip_booked"
  | "cash_fare_clicked"
  | "agent_asked"
  | "agent_answered"
  | "agent_limited";

const OPT_OUT_KEY = "pp.analytics.optout";
// posthog-js is loaded on demand, only when analytics is configured, to keep pages light.
let posthog: PostHog | null = null;
let loading = false;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Global Privacy Control: honored as an opt-out. */
export function hasGpc(): boolean {
  return typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function isOptedOut(): boolean {
  return hasGpc() || storage()?.getItem(OPT_OUT_KEY) === "1";
}

export function initAnalytics() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (posthog || loading || !key || typeof window === "undefined") return;
  loading = true;
  void import("posthog-js").then(({ default: client }) => {
    client.init(key, {
      api_host: "/ingest",
      ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.posthog.com",
      person_profiles: "identified_only",
      persistence: "localStorage",
      ip: false,
      session_recording: { maskAllInputs: true },
      opt_out_capturing_by_default: isOptedOut(),
    });
    posthog = client;
  });
}

export function setOptOut(optOut: boolean) {
  storage()?.setItem(OPT_OUT_KEY, optOut ? "1" : "0");
  if (optOut) posthog?.opt_out_capturing();
  else posthog?.opt_in_capturing();
}

export function track(event: EventName, properties: Record<string, string | number | boolean | null> = {}) {
  if (!posthog || isOptedOut()) return;
  posthog.capture(event, properties);
}
