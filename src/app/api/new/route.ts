import { fetchNewArticles } from "@/lib/fetchNewArticles";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") || "1");
  const limit = Number(url.searchParams.get("limit") || "5");
  const period = url.searchParams.get("period") || undefined;
  const category = url.searchParams.get("category") || undefined;

  try {
    const data = await fetchNewArticles({ page, limit, period, category });
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/new error:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
