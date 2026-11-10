// api/weekly-ranking/latest/route.ts
import { NextRequest, NextResponse } from "next/server";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import {
  resolveLatestWeeklyRanking,
  WeeklyRankingItemsFetchError,
  WeeklyRankingNotFoundError,
  WeeklyRankingPageFetchError,
} from "@/lib/ranking/weeklyRankingService";

/* =========================
   GET /api/weekly-ranking/latest
   ?service=ebook
   &floor=comic
========================= */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const service = searchParams.get("service");
  const floor = searchParams.get("floor");

  if (!service || !floor) {
    return NextResponse.json(
      { error: "service and floor are required" },
      { status: 400 },
    );
  }

  try {
    const data = await resolveLatestWeeklyRanking(supabase, service, floor);
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof WeeklyRankingPageFetchError) {
      return NextResponse.json(
        { error: "page fetch failed", detail: err.detail },
        { status: 500 },
      );
    }
    if (err instanceof WeeklyRankingNotFoundError) {
      return NextResponse.json(
        { error: "no ranking data found" },
        { status: 404 },
      );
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
