import AccessLikesRankingView from "@/components/ranking/AccessLikesRankingView";
import {
  ACCESS_LIKES_DEFAULT_DAYS,
  ACCESS_LIKES_DEFAULT_LIMIT,
  fetchSiteAccessLikesRanking,
} from "@/lib/ranking/accessLikesRanking";
import {
  getRankingChartLabel,
  getSitePrimaryFloorLabel,
  getSitePrimaryRankingFloor,
  isSingleFloorRankingSite,
} from "@/lib/ranking/siteRankingScope";

export async function generateMetadata() {
  const days = ACCESS_LIKES_DEFAULT_DAYS;
  const chartLabel = getRankingChartLabel(getSitePrimaryFloorLabel());
  const title = `${chartLabel} アクセス数 人気ランキング｜${days}日間`;
  const description =
    `${chartLabel}作品のアクセス数ランキング（${days}日間）を掲載。` +
    "直近で注目されているタイトルを順位で比較でき、今週チェックしたい人気作を効率よく探せます。";

  return { title, description, openGraph: { title, description } };
}

/** Genre-axis canonical access ranking (`/ranking/genre/access`). */
export default async function GenreAccessRankingPage() {
  const singleFloor = isSingleFloorRankingSite();
  const primaryFloor = getSitePrimaryRankingFloor();
  const chartLabel = getRankingChartLabel(getSitePrimaryFloorLabel());
  const items = await fetchSiteAccessLikesRanking("access", {
    days: ACCESS_LIKES_DEFAULT_DAYS,
    limit: ACCESS_LIKES_DEFAULT_LIMIT,
  });

  return (
    <AccessLikesRankingView
      kind="access"
      items={items}
      title={`${chartLabel} アクセス数 人気ランキング（${ACCESS_LIKES_DEFAULT_DAYS}日間）`}
      genreHeading={singleFloor ? undefined : "フロア別アクセス ランキング"}
      currentFloor={singleFloor ? primaryFloor : undefined}
      weeklyFloor={primaryFloor}
    />
  );
}
