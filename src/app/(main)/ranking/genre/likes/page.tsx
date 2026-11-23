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
  const title = `${chartLabel} いいね数 人気ランキング｜${days}日間`;
  const description =
    `${chartLabel}作品のいいね数ランキング（${days}日間）を掲載。` +
    "ユーザー支持の高いタイトルを順位で比較でき、評価の集まる話題作を効率よくチェックできます。";

  return { title, description, openGraph: { title, description } };
}

/** Genre-axis canonical likes ranking (`/ranking/genre/likes`). */
export default async function GenreLikesRankingPage() {
  const singleFloor = isSingleFloorRankingSite();
  const primaryFloor = getSitePrimaryRankingFloor();
  const chartLabel = getRankingChartLabel(getSitePrimaryFloorLabel());
  const items = await fetchSiteAccessLikesRanking("likes", {
    days: ACCESS_LIKES_DEFAULT_DAYS,
    limit: ACCESS_LIKES_DEFAULT_LIMIT,
  });

  return (
    <AccessLikesRankingView
      kind="likes"
      items={items}
      title={`${chartLabel} いいね数 人気ランキング（${ACCESS_LIKES_DEFAULT_DAYS}日間）`}
      genreHeading={singleFloor ? undefined : "フロア別 いいね ランキング"}
      currentFloor={singleFloor ? primaryFloor : undefined}
      weeklyFloor={primaryFloor}
    />
  );
}
