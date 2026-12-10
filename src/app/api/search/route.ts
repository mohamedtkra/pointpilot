import { NextResponse } from "next/server";
import { guard } from "@/lib/guard";
import { runSearch, SearchBodySchema } from "@/lib/search";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const blocked = guard(request, "search");
  if (blocked) return blocked;
  const parsed = SearchBodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid search" }, { status: 400 });
  }
  try {
    return NextResponse.json(await runSearch(parsed.data));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
