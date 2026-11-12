import { notFound } from "next/navigation";
import AccessLikesRankingView from "@/components/ranking/AccessLikesRankingView";
import {
  ACCESS_LIKES_DEFAULT_DAYS,
  ACCESS_LIKES_DEFAULT_LIMIT,
  fetchSiteAccessLikesRanking,
} from "@/lib/ranking/accessLikesRanking";
import {
  getRankingChartLabel,
  isRankingFloorAllowed,
} from "@/lib/ranking/siteRankingScope";
import {
  getGridType,
  getServiceFloorFromSegment,
  isProductRankingFloor,
  typeMapping,
} from "@/lib/typeMapping";

type Props = {
  params: Promise<{ floor: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { floor: floorSegment } = await params;
  if (!isProductRankingFloor(floorSegment)) notFound();
  if (!isRankingFloorAllowed(floorSegment)) notFound();
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) notFound();
  const gridType = getGridType(resolved.service, resolved.floor);
  if (!gridType) notFound();

  const label = getRankingChartLabel(typeMapping[gridType].label.ja);
  const days = ACCESS_LIKES_DEFAULT_DAYS;
  const title = `${label} アクセス数 人気ランキング｜${days}日間`;
  const description =
    `${label}のアクセス数ランキング（${days}日間）を掲載。` +
    "注目作品の順位や話題のタイトルを比較しながら確認でき、今週チェックしておきたい人気作を効率よく探せます。";

  return { title, description, openGraph: { title, description } };
}

export default async function FloorAccessRankingPage({ params }: Props) {
  const { floor: floorSegment } = await params;
  if (!isProductRankingFloor(floorSegment)) notFound();
  if (!isRankingFloorAllowed(floorSegment)) notFound();
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) notFound();
  const { floor } = resolved;

  const gridType = getGridType(resolved.service, floor);
  if (!gridType) notFound();

  const label = getRankingChartLabel(typeMapping[gridType].label.ja);
  const items = await fetchSiteAccessLikesRanking("access", {
    days: ACCESS_LIKES_DEFAULT_DAYS,
    limit: ACCESS_LIKES_DEFAULT_LIMIT,
    floorSegment: floor,
  });

  return (
    <AccessLikesRankingView
      kind="access"
      items={items}
      title={`${label} アクセス数 人気ランキング（${ACCESS_LIKES_DEFAULT_DAYS}日間）`}
      currentFloor={floor}
      weeklyFloor={floor}
    />
  );
}
