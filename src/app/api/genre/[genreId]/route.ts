// src/app/api/genre/[genreId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { fetchGenreById } from "@/lib/fetchGenreById";

/**
 * GET /api/genre/[genreId]
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ genreId: string }> },
) {
  try {
    const { genreId } = await context.params;

    if (!genreId) {
      return NextResponse.json({ error: "Invalid genreId" }, { status: 400 });
    }

    const genre = await fetchGenreById(genreId);
    if (!genre) {
      return NextResponse.json(
        { error: "Internal Server Error" },
        { status: 500 },
      );
    }

    return NextResponse.json(genre);
  } catch (e) {
    console.error("[GENRE_ITEM_API_ERROR]", e);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
