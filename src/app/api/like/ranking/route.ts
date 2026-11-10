import { supabaseServer } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const limit = Math.min(Number(url.searchParams.get("limit") ?? "50"), 100);

  const { data: contents, error } = await supabaseServer
    .from("trn_contents")
    .select("content_id, title, like_count")
    .order("like_count", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[like/ranking]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (contents && contents.length > 0) {
    const res = NextResponse.json({ items: contents });
    res.headers.set(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=120",
    );
    return res;
  }

  const { data: agg, error: aggErr } = await supabaseServer
    .from("trn_likes")
    .select("content_id")
    .limit(1000);

  if (aggErr) {
    console.error("[like/ranking] fallback", aggErr);
    return NextResponse.json({ error: aggErr.message }, { status: 500 });
  }

  const countMap = new Map<string, number>();
  for (const row of agg ?? []) {
    countMap.set(row.content_id, (countMap.get(row.content_id) ?? 0) + 1);
  }

  const items = [...countMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([content_id, like_count]) => ({ content_id, title: null, like_count }));

  const res = NextResponse.json({ items });
  res.headers.set(
    "Cache-Control",
    "public, s-maxage=30, stale-while-revalidate=60",
  );
  return res;
}
