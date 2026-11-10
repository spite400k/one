import { NextRequest, NextResponse } from "next/server";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { typeMapping } from "@/lib/typeMapping";
import {
  resolveSiteAttentionGenres,
  SITE_ATTENTION_DAYS,
} from "@/lib/genre/siteAttentionService";

/**
 * GET /api/genre/site-attention?category=digital_videoa&days=7
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const days = Math.min(
      Math.max(Number(searchParams.get("days") ?? SITE_ATTENTION_DAYS), 1),
      30
    );

    if (!category || !(category in typeMapping)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const { service, floor } = typeMapping[category as keyof typeof typeMapping];
    const result = await resolveSiteAttentionGenres(
      supabase,
      service,
      floor,
      days
    );

    if (!result) {
      return NextResponse.json({ days, genres: [] });
    }

    const res = NextResponse.json(result);
    res.headers.set(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600"
    );
    return res;
  } catch (e: unknown) {
    console.error("[GENRE_SITE_ATTENTION_API_ERROR]", e);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
