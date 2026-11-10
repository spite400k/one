import { NextRequest, NextResponse } from "next/server";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { typeMapping } from "@/lib/typeMapping";
import { resolveWeeklyGenreTop } from "@/lib/genre/genreTopService";

/**
 * GET /api/genre/top/2026/08?category=digital_videoa
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ year: string; week: string }> }
) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const { year, week } = await context.params;

    if (!category || !(category in typeMapping)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const yearNum = Number(year);
    const weekNum = Number(week);
    if (!Number.isFinite(yearNum) || !Number.isFinite(weekNum)) {
      return NextResponse.json({ error: "Invalid year or week" }, { status: 400 });
    }

    const { service, floor } = typeMapping[category as keyof typeof typeMapping];
    const result = await resolveWeeklyGenreTop(
      supabase,
      service,
      floor,
      yearNum,
      weekNum
    );

    if (!result) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (e: unknown) {
    console.error("[GENRE_TOP_WEEK_API_ERROR]", e);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
