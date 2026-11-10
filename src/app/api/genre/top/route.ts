// src/app/api/genre/top/route.ts
import { NextRequest, NextResponse } from "next/server";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { typeMapping } from "@/lib/typeMapping";
import { resolveGenreTop } from "@/lib/genre/genreTopService";

/**
 * GET /api/genre/top?category=ebook_comic
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    if (!category || !(category in typeMapping)) {
      return NextResponse.json(
        { error: "Invalid category" },
        { status: 400 },
      );
    }

    const { service, floor } = typeMapping[category as keyof typeof typeMapping];
    const response = await resolveGenreTop(supabase, service, floor);
    return NextResponse.json(response);
  } catch (e: unknown) {
    console.error("[GENRE_TOP_API_ERROR]", e);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
