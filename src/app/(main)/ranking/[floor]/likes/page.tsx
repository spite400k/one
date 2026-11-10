import { notFound } from "next/navigation";
import AccessLikesRankingView from "@/components/ranking/AccessLikesRankingView";
import {
  ACCESS_LIKES_DEFAULT_DAYS,
  ACCESS_LIKES_DEFAULT_LIMIT,
  fetchFloorAccessLikesRanking,
} from "@/lib/ranking/accessLikesRanking";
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
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) notFound();
  const gridType = getGridType(resolved.service, resolved.floor);
  if (!gridType) notFound();

  const label = typeMapping[gridType].label.ja;
  const days = ACCESS_LIKES_DEFAULT_DAYS;
  const title = `${label}ジャンル DMM いいね数 人気ランキング｜${days}日間`;
  const description =
    `${label}ジャンルのDMMいいね数ランキング（${days}日間）を掲載。` +
    "ユーザー評価が集まる作品を順位で比較でき、話題作や定番人気タイトルをまとめて確認しながら次に見る作品を選べます。";

  return { title, description, openGraph: { title, description } };
}

export default async function FloorLikesRankingPage({ params }: Props) {
  const { floor: floorSegment } = await params;
  if (!isProductRankingFloor(floorSegment)) notFound();
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) notFound();
  const { service, floor } = resolved;

  const gridType = getGridType(service, floor);
  if (!gridType) notFound();

  const label = typeMapping[gridType].label.ja;
  const items = await fetchFloorAccessLikesRanking(
    "likes",
    service,
    floor,
    ACCESS_LIKES_DEFAULT_DAYS,
    ACCESS_LIKES_DEFAULT_LIMIT,
  );

  return (
    <AccessLikesRankingView
      kind="likes"
      items={items}
      title={`${label}ジャンル DMM いいね数 人気ランキング（${ACCESS_LIKES_DEFAULT_DAYS}日間）`}
      currentFloor={floor}
      weeklyFloor={floor}
    />
  );
}
