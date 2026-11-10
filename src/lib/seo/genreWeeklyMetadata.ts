import type { Metadata } from "next";
import type { GenreListingGridType } from "@/lib/seo/genreListingMetadata";
import { typeMapping } from "@/lib/typeMapping";
import { formatGenreWeekLabel } from "@/lib/genre/weeklyGenreRanking";
import { generatePageMeta } from "@/lib/metadata";
import { trimMetaDescription } from "@/lib/seo/buildMetaDescription";
import { parseDate } from "@/lib/ranking";
import { isIndexablePublicPath } from "@/lib/seo/indexablePaths";
import {
  isIndexableWeeklyArchive,
  productRobots,
} from "@/lib/seo/indexingPolicy";

export function buildGenreWeeklyIndexMetadata(
  gridType: GenreListingGridType
): Metadata {
  const cfg = typeMapping[gridType];
  const path = `${cfg.href}/genre/weekly`;
  const pageTitle = `${cfg.label.ja}週次人気ジャンル一覧`;
  const description = trimMetaDescription(
    `${cfg.label.ja}の週次人気ジャンルアーカイブ。` +
      "FANZA週間ランキングから算出したジャンルTOP10を過去週から確認できます。"
  );
  return generatePageMeta({ pageTitle, path, description }).metadata;
}

export function buildGenreWeeklyArchiveMetadata(
  gridType: GenreListingGridType,
  date: string
): Metadata {
  const cfg = typeMapping[gridType];
  const parsed = parseDate(date);
  if (!parsed) return {};

  const weekLabel = formatGenreWeekLabel(Number(parsed.year), Number(parsed.week));
  const path = `${cfg.href}/genre/weekly/${date}`;
  const pageTitle = `${weekLabel}の${cfg.label.ja}人気ジャンルTOP10`;
  const description = trimMetaDescription(
    `${weekLabel}時点の${cfg.label.ja}人気ジャンルランキング。` +
      "各ジャンルの週間ランキング入賞作品をまとめて確認できます。"
  );

  const metadata = generatePageMeta({ pageTitle, path, description }).metadata;
  return {
    ...metadata,
    robots: productRobots(
      isIndexablePublicPath(path) || isIndexableWeeklyArchive(date),
    ),
  };
}
