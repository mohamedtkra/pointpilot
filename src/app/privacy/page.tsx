import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

const SECTIONS = [
  ["What we never collect", "Bank or airline logins, passwords, card numbers, or your exact identity. You never connect an account to PointPilot."],
  ["Your points", "Balances you enter stay in your browser's storage. They are sent with a search only to rank results, and are not stored on our servers."],
  ["Searches", "We save anonymous price snapshots (route, date, cabin, price) to learn price patterns. They contain no personal data."],
  ["Analytics", "We use PostHog, hosted in the EU, to see which steps work. IP addresses are discarded, form inputs are masked, and events never contain names, emails or exact balances. You can opt out at any time, and we honor Global Privacy Control."],
  ["AI", "Your trip description is sent to Anthropic's Claude to read it and write a short explanation of the results. Questions you ask the AI assistant, with your points balances, are sent to Anthropic to answer them. We don't send question text to our analytics, and the assistant can't book, transfer points or log in anywhere."],
  ["Your choices", "Clear your browser storage to delete your wallet. To opt out of analytics, use the notice or turn on Global Privacy Control in your browser."],
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Privacy</h1>
      <p className="mt-3 text-muted">PointPilot is a prototype. This page explains, in plain words, what data it uses and why.</p>
      <div className="mt-8 grid gap-4">
        {SECTIONS.map(([title, body]) => (
          <section key={title} className="rounded-2xl border border-border bg-surface p-5 shadow-card">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-1.5 text-sm text-muted">{body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
