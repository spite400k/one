import { NextRequest, NextResponse } from "next/server";
import { applySiteWeeklyGenreFilter } from "@/lib/ranking/applySiteWeeklyGenreFilter";
import {
  resolveLatestWeeklyRanking,
  resolveWeeklyRankingByYearWeek,
  WeeklyRankingItemsFetchError,
  WeeklyRankingNotFoundError,
  WeeklyRankingPageFetchError,
} from "@/lib/ranking/weeklyRankingService";
import { supabaseServer as supabase } from "@/lib/supabaseServer";

/* =========================
   GET /api/weekly-ranking
   ?service=ebook
   &floor=comic
   &year=2026
   &week=08
   Site genre-axis (defaultGenreNames) applies filter + renumber.
========================= */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const service = searchParams.get("service");
  const floor = searchParams.get("floor");
  const year = searchParams.get("year");
  const week = searchParams.get("week");
  const latest = searchParams.get("latest");

  if (
    !service ||
    !floor ||
    (!year && latest !== "true") ||
    (!week && latest !== "true")
  ) {
    return NextResponse.json(
      { error: "service, floor, year, week are required" },
      { status: 400 },
    );
  }

  try {
    const ranking =
      latest === "true"
        ? await resolveLatestWeeklyRanking(supabase, service, floor)
        : await resolveWeeklyRankingByYearWeek(
            supabase,
            service,
            floor,
            Number(year),
            Number(week),
          );

    return NextResponse.json({
      page: ranking.page,
      items: applySiteWeeklyGenreFilter(ranking.items),
    });
  } catch (err) {
    if (err instanceof WeeklyRankingNotFoundError) {
      if (latest === "true") {
        return NextResponse.json(null);
      }
      return NextResponse.json({ error: "not found" }, { status: 200 });
    }
    if (err instanceof WeeklyRankingItemsFetchError) {
      return NextResponse.json(
        { error: "ranking fetch failed" },
        { status: 500 },
      );
    }
    if (err instanceof WeeklyRankingPageFetchError) {
      console.error("weekly-ranking API page error:", err.detail);
      return NextResponse.json(
        { error: "internal error" },
        { status: 500 },
      );
    }
    console.error("weekly-ranking API error:", err);
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}
