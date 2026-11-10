import { withAffiliateUrlsList } from "@/lib/dmmAffiliate";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") || "1");
  const limit = Number(url.searchParams.get("limit") || "5");
  const offset = (page - 1) * limit;
  const period = url.searchParams.get("period"); // ← フィルタ条件（日付 or 月）
  const category = url.searchParams.get("category"); // ← フィルタ条件（カテゴリ）

  let query = supabase
    .from("vw_posted_dmm_items")
    .select(
      `
      content_id,
      floor,
      title,
      auto_comment,
      created_at,
      sample_images,
      sample_movie_url,
      item_url,
      affiliate_url
      `
    )
    .order("created_at", { ascending: false });

  // ✅ period指定があれば日別／月別でフィルタ
  if (period) {
    if (period.length === 10) {
      // 例: 2025-11-03 → その1日のみ
      query = query
        .gte("created_at", `${period}T00:00:00+09:00`)
        .lt("created_at", `${period}T23:59:59+09:00`);
    } else if (period.length === 7) {
      // 例: 2025-11 → その月全体
      const [year, month] = period.split("-");
      const nextMonth = Number(month) === 12 ? "01" : String(Number(month) + 1).padStart(2, "0");
      const nextYear = Number(month) === 12 ? Number(year) + 1 : Number(year);

      query = query
        .gte("created_at", `${year}-${month}-01T00:00:00+09:00`)
        .lt("created_at", `${nextYear}-${nextMonth}-01T00:00:00+09:00`);
    }
  }
  if (category) query = query.eq("floor", category);

  // ✅ ページネーション
  query = query.range(offset, offset + limit - 1);

  const { data, error } = await query;

  if (error) {
    console.error("Supabase error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(withAffiliateUrlsList(data ?? []));
}
