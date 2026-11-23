import type { Metadata } from "next";
import {
  getGridType,
  getServiceFloorFromSegment,
  isProductRankingFloor,
  typeMapping,
} from "@/lib/typeMapping";
import { isWeeklyRankingUiFloor } from "@/lib/ranking/rankingHubLinks";
import {
  getRankingChartLabel,
  getWeeklyRankingBasePath,
  isRankingFloorAllowed,
} from "@/lib/ranking/siteRankingScope";
import { generatePageMeta } from "@/lib/metadata";
import { getSiteUrl } from "@/lib/siteUrl";
import {
  isIndexableWeeklyArchive,
  productRobots,
} from "@/lib/seo/indexingPolicy";
import { isIndexablePublicPath } from "@/lib/seo/indexablePaths";
import { formatWeeklyRankingLabel } from "@/lib/formatWeeklyRankingLabel";
import { parseDate } from "@/lib/ranking";

export function buildWeeklyHubMetadata(floorSegment: string): Metadata {
  if (!isProductRankingFloor(floorSegment)) return {};
  if (!isRankingFloorAllowed(floorSegment)) return {};
  if (!isWeeklyRankingUiFloor(floorSegment)) {
    return { robots: { index: false, follow: false } };
  }
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) return {};
  const gridType = getGridType(resolved.service, resolved.floor);
  if (!gridType) return {};
  const label = getRankingChartLabel(typeMapping[gridType].label.ja);
  const basePath = getWeeklyRankingBasePath(floorSegment);
  return generatePageMeta({
    pageTitle: `${label}週間人気ランキング一覧・過去週からTOPを確認`,
    path: `${basePath}/weekly`,
    description:
      `${label}の週間人気ランキング一覧ページです。最新週の人気作から過去週まで辿り、順位推移や初登場作品を比較しながら今週の注目タイトルをチェックできます。`,
  }).metadata;
}

export function buildWeeklyArchiveMetadata(
  floorSegment: string,
  date: string,
): Metadata {
  if (!isProductRankingFloor(floorSegment)) return {};
  if (!isRankingFloorAllowed(floorSegment)) return {};
  if (!isWeeklyRankingUiFloor(floorSegment)) {
    return { robots: { index: false, follow: false } };
  }
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) return {};
  const { service, floor } = resolved;
  const parsed = parseDate(date);
  if (!parsed) return {};
  const gridType = getGridType(service, floor);
  if (!gridType) return {};
  const label = getRankingChartLabel(typeMapping[gridType].label.ja);
  const basePath = getWeeklyRankingBasePath(floorSegment);
  const pathname = `${basePath}/weekly/${date}`;
  const indexable =
    isIndexablePublicPath(pathname) ||
    isIndexablePublicPath(`/ranking/${floor}/weekly/${date}`) ||
    isIndexableWeeklyArchive(date);

  return {
    title: `【最新】${label}人気ランキング（${formatWeeklyRankingLabel(parsed.year, parsed.week)}）`,
    description:
      `${label}の週間人気ランキングを掲載。` +
      `先週比・初登場・順位推移をまとめて確認でき、今週注目の作品探しや比較チェックに役立ちます。`,
    alternates: {
      canonical: `${getSiteUrl()}${pathname}`,
    },
    robots: productRobots(indexable),
  };
}
