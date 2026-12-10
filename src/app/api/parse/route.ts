import { NextResponse } from "next/server";
import { guard } from "@/lib/guard";
import { z } from "zod";
import { parseTrip } from "@/lib/ai";

export const runtime = "nodejs";

const Body = z.object({ text: z.string().trim().min(3).max(500) });

export async function POST(request: Request) {
  const blocked = guard(request, "parse");
  if (blocked) return blocked;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Describe your trip in a few words" }, { status: 400 });
  return NextResponse.json(await parseTrip(parsed.data.text));
}
