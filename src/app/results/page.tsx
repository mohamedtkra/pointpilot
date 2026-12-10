import type { Metadata } from "next";
import { Suspense } from "react";
import { Results } from "@/components/results";

export const metadata: Metadata = { title: "Your options" };

export default function ResultsPage() {
  return (
    <Suspense>
      <Results />
    </Suspense>
  );
}
