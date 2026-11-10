import { withAffiliateUrls } from "@/lib/dmmAffiliate";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { NextRequest, NextResponse } from "next/server";

/* =========================
   GET /api/weekly-ranking
   ?service=ebook
   &floor=comic
   &year=2026
   &week=08
========================= */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const service = searchParams.get("service");
  const floor = searchParams.get("floor");
  const year = searchParams.get("year");
  const week = searchParams.get("week");
  const latest = searchParams.get("latest");
  // // console.log("API Request Params:", { service, floor, year, week, latest }); // 🔍 デバッグ用ログ
  if (!service || !floor || (!year && latest !== "true") || (!week && latest !== "true")) {
    return NextResponse.json(
      { error: "service, floor, year, week are required" },
      { status: 400 }
    );
  }

  let targetYear = year;
  let targetWeek = week ? week.padStart(2, "0") : "";

  // 🔥 latest=true の場合はDBから最新週を取得
  if (latest === "true") {
    const { data: page, error: pageError } = await supabase
      .from("dmm_weekly_ranking_pages")
      .select("*")
      .eq("service", service)
      .eq("floor", floor)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    // console.log("Latest page fetch:", { page, pageError }); // 🔍 デバッグ用ログ
    if (!page) {
      return NextResponse.json(null);
    }
    
    targetYear = String(page.year);
    targetWeek = String(page.week).padStart(2, "0");
  }

  try {
    /* =========================
       1️⃣ 週ページ情報取得
    ========================== */
    const { data: page, error: pageError } = await supabase
      .from("dmm_weekly_ranking_pages")
      .select("*")
      .eq("service", service)
      .eq("floor", floor)
      .eq("year", Number(targetYear))
      .eq("week", Number(targetWeek))
      .single();

    if (pageError || !page) {
      return NextResponse.json({ error: "not found" }, { status: 200 });
    }

    /* =========================
       2️⃣ ランキング本体取得
    ========================== */
    const { data: items, error: itemsError } = await supabase
      .from("dmm_weekly_rankings")
      .select(`
        *,
        item:vw_posted_dmm_items (
          title,
          maker,
          price,
          campaign,
          review_average,
          review_count,
          release_date,
          item_url,
          affiliate_url,
          image_small_url,
          image_large_url
        )
      `)
      .eq("service", service)
      .eq("floor", floor)
      .eq("year", Number(targetYear))
      .eq("week", Number(targetWeek))
      .order("rank", { ascending: true });

    if (itemsError) {
      return NextResponse.json(
        { error: "ranking fetch failed" },
        { status: 500 }
      );
    }

    const enrichedItems = items?.map((row) =>
      withAffiliateUrls({ ...row, ...row.item }),
    );
    return NextResponse.json({
      page,
      items: enrichedItems,
    });

  } catch (err) {
    console.error("weekly-ranking API error:", err);
    return NextResponse.json(
      { error: "internal error" },
      { status: 500 }
    );
  }
}