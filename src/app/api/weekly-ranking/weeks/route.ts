import { NextRequest, NextResponse } from "next/server";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { resolveWeeklyRankingWeekList } from "@/lib/ranking/weeklyRankingService";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const service = searchParams.get("service");
  const floor = searchParams.get("floor");
  const limit = Number(searchParams.get("limit") ?? 10);

  if (!service || !floor) {
    return NextResponse.json(
      { error: "service and floor are required" },
      { status: 400 },
    );
  }

  try {
    const weeks = await resolveWeeklyRankingWeekList(
      supabase,
      service,
      floor,
      limit,
    );
    return NextResponse.json(weeks);
  } catch (err) {
    console.error(err);
    if (err instanceof Error) {
      return NextResponse.json({ error: "internal error" }, { status: 500 });
    }
    return NextResponse.json({ error: "fetch failed" }, { status: 500 });
  }
}
