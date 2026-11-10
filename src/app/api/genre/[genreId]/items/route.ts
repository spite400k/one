// src/app/api/genre/[genreId]/items/route.ts
import { NextRequest, NextResponse } from "next/server";
import { fetchGenreItems } from "@/lib/genre/fetchGenreItems";

/**
 * GET /api/genre/[genreId]/items
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ genreId: string }> },
) {
  try {
    const { genreId } = await context.params;
    const searchParams = req.nextUrl.searchParams;
    const service = searchParams.get("service");
    const floor = searchParams.get("floor");

    if (!genreId || !service || !floor) {
      return NextResponse.json({ error: "Invalid genreId" }, { status: 400 });
    }

    const result = await fetchGenreItems(genreId, service, floor);
    return NextResponse.json(result);
  } catch (e) {
    console.error("[GENRE_ITEM_API_ERROR]", e);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
