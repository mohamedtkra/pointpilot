import type { Metadata } from "next";
import { WalletEditor } from "@/components/wallet-editor";

export const metadata: Metadata = { title: "My points" };

export default function WalletPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">My points</h1>
      <p className="mt-2 text-muted">
        Add the programs you hold and a rough balance. A range is enough: we use the low end to stay safe. Your balances stay in
        this browser, and we never ask for logins.
      </p>
      <WalletEditor />
    </div>
  );
}
