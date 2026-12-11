import type { Metadata } from "next";
import { AskAgent } from "@/components/ask-agent";

export const metadata: Metadata = { title: "Ask PointPilot" };

export default function AskPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <AskAgent />
    </div>
  );
}
