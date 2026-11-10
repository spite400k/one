import { NextResponse } from "next/server";
import {
  AFFILIATE_CLICK_DEFAULT_DAYS,
  AFFILIATE_CLICK_DEFAULT_LIMIT,
  AFFILIATE_CLICK_TREND_DEFAULT_DAYS,
  AFFILIATE_CLICK_TREND_DEFAULT_TOP_N,
  fetchAffiliateClickDailyTrend,
  fetchAffiliateClickRanking,
} from "@/lib/ranking/affiliateClickRanking";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const days = parseInt(
    searchParams.get("days") ?? String(AFFILIATE_CLICK_DEFAULT_DAYS),
    10,
  );
  const limit = parseInt(
    searchParams.get("limit") ?? String(AFFILIATE_CLICK_DEFAULT_LIMIT),
    10,
  );
  const trendDays = parseInt(
    searchParams.get("trendDays") ?? String(AFFILIATE_CLICK_TREND_DEFAULT_DAYS),
    10,
  );
  const topN = parseInt(
    searchParams.get("topN") ?? String(AFFILIATE_CLICK_TREND_DEFAULT_TOP_N),
    10,
  );

  try {
    const [items, daily] = await Promise.all([
      fetchAffiliateClickRanking(
        Number.isFinite(days) ? days : AFFILIATE_CLICK_DEFAULT_DAYS,
        Number.isFinite(limit) ? limit : AFFILIATE_CLICK_DEFAULT_LIMIT,
      ),
      fetchAffiliateClickDailyTrend(
        Number.isFinite(trendDays) ? trendDays : AFFILIATE_CLICK_TREND_DEFAULT_DAYS,
        Number.isFinite(topN) ? topN : AFFILIATE_CLICK_TREND_DEFAULT_TOP_N,
      ),
    ]);

    return NextResponse.json({ items, daily });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
