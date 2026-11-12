import { fetchNewDailyCounts } from "@/lib/fetchNewArticles";
import { NextResponse } from "next/server";

/**
 * 📅 日別件数取得API（GET）
 * 例: /api/new/daily-counts
 * サイト固定ジャンル・有効フロアで集計する。
 */
export async function GET() {
  try {
    const data = await fetchNewDailyCounts();
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/new/daily-counts error:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
