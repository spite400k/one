import type { Metadata } from "next";
import AffiliateClickAdminView from "@/components/admin/AffiliateClickAdminView";
import {
  AFFILIATE_CLICK_DEFAULT_DAYS,
  AFFILIATE_CLICK_DEFAULT_LIMIT,
  AFFILIATE_CLICK_TREND_DEFAULT_DAYS,
  AFFILIATE_CLICK_TREND_DEFAULT_TOP_N,
  fetchAffiliateClickDailyTrend,
  fetchAffiliateClickRanking,
} from "@/lib/ranking/affiliateClickRanking";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "アフィリエイトクリック数（管理者）",
  robots: { index: false, follow: false },
};

export default async function AffiliateClicksAdminPage() {
  const days = AFFILIATE_CLICK_DEFAULT_DAYS;
  const trendDays = AFFILIATE_CLICK_TREND_DEFAULT_DAYS;

  const [items, daily] = await Promise.all([
    fetchAffiliateClickRanking(days, AFFILIATE_CLICK_DEFAULT_LIMIT),
    fetchAffiliateClickDailyTrend(
      trendDays,
      AFFILIATE_CLICK_TREND_DEFAULT_TOP_N,
    ),
  ]);

  return (
    <AffiliateClickAdminView
      items={items}
      daily={daily}
      days={days}
      trendDays={trendDays}
    />
  );
}
