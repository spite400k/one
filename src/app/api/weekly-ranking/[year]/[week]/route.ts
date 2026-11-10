import { NextRequest, NextResponse } from "next/server";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import {
  resolveWeeklyRankingByYearWeek,
  WeeklyRankingItemsFetchError,
  WeeklyRankingNotFoundError,
} from "@/lib/ranking/weeklyRankingService";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ year: string; week: string }> },
) {
  const { searchParams } = new URL(req.url);

  const service = searchParams.get("service");
  const floor = searchParams.get("floor");

  if (!service || !floor) {
    return NextResponse.json(
      { error: "service and floor are required" },
      { status: 400 },
    );
  }

  const { year, week } = await params;
  const yearNum = Number(year);
  const weekNum = Number(week);

  try {
    const data = await resolveWeeklyRankingByYearWeek(
      supabase,
      service,
      floor,
      yearNum,
      weekNum,
    );
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof WeeklyRankingNotFoundError) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    if (err instanceof WeeklyRankingItemsFetchError) {
      return NextResponse.json(
        { error: "ranking fetch failed" },
        { status: 500 },
      );
    }
    console.error(err);
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}
