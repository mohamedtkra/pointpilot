import { NextResponse } from "next/server";
import { guard } from "@/lib/guard";
import { z } from "zod";
import { getProviders } from "@/lib/providers";

export const runtime = "nodejs";

const Body = z.object({
  award: z.object({
    id: z.string().max(120),
    programId: z.string().max(40),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    cabin: z.enum(["economy", "premium", "business", "first"]),
    points: z.number(),
  }),
  origin: z.string().length(3),
  destination: z.string().length(3),
  travelers: z.number().int().min(1).max(9),
});

/** Live re-check of one award seat before the user transfers points (they can't be moved back). */
export async function POST(request: Request) {
  const blocked = guard(request, "recheck");
  if (blocked) return blocked;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { award, origin, destination, travelers } = parsed.data;
  try {
    const available = await getProviders().award.recheck(
      { ...award, taxesUsd: 0, seatsLeft: travelers, stops: 0, durationMinutes: 0, carriers: [], dataAgeMinutes: 0 },
      { origin, destination, startDate: award.date, endDate: award.date, cabin: award.cabin, travelers },
    );
    return NextResponse.json({ available, checkedAt: new Date().toISOString() });
  } catch (error) {
    console.error("recheck failed", error);
    return NextResponse.json({ error: "We couldn't re-check this seat. Don't transfer points yet." }, { status: 502 });
  }
}
