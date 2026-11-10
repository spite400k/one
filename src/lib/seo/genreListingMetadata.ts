import type { Metadata } from "next";
import type { GridType } from "@/lib/typeMapping";
import { typeMapping } from "@/lib/typeMapping";
import { generatePageMeta } from "@/lib/metadata";
import { trimMetaDescription } from "@/lib/seo/buildMetaDescription";

export type GenreListingGridType = Exclude<GridType, "actress">;

/** ジャンル詳細ページの H1 / pageTitle と揃える */
export function buildGenreListingPageTitle(genreName: string, categoryLabel: string): string {
  return `「${genreName}」の${categoryLabel}人気・新着作品一覧`;
}

/** ジャンル index ページの H1 / pageTitle と揃える */
export function buildGenreIndexPageTitle(categoryLabel: string): string {
  return `${categoryLabel}人気ジャンル一覧`;
}

export function buildGenreIndexDescription(categoryLabel: string): string {
  return trimMetaDescription(
    `${categoryLabel}の人気ジャンルをジャンル名で探せます。` +
      "各ジャンルの新着・話題作・おすすめを比較し、気になる作品一覧へすぐ進めます。" +
      "サンプル・レビュー付きで内容を確認できます。",
  );
}

export function buildGenreListingDescription(
  genreName: string,
  categoryLabel: string,
): string {
  return trimMetaDescription(
    `「${genreName}」の${categoryLabel}を人気順・新着順で一覧。` +
      "サンプル・レビュー・価格で比較し、ジャンル名から気になる作品をすぐ探せます。" +
      "関連の人気作・新着もまとめてチェックできます。",
  );
}

export function buildGenreIndexMetadata(gridType: GenreListingGridType): Metadata {
  const cfg = typeMapping[gridType];
  const path = `${cfg.href}/genre`;
  const pageTitle = buildGenreIndexPageTitle(cfg.label.ja);
  const description = buildGenreIndexDescription(cfg.label.ja);
  return generatePageMeta({ pageTitle, path, description }).metadata;
}

export function buildGenreListingMetadata(
  genreId: string,
  genreName: string,
  gridType: GenreListingGridType
): Metadata {
  const cfg = typeMapping[gridType];
  const path = `${cfg.href}/genre/${genreId}`;
  const pageTitle = buildGenreListingPageTitle(genreName, cfg.label.ja);
  const description = buildGenreListingDescription(genreName, cfg.label.ja);
  return generatePageMeta({
    pageTitle,
    path,
    description,
  }).metadata;
}

/**
 * ジャンル取得失敗時の metadata。
 * ルート layout の default（FANZA 先頭）に落とさない。常に noindex。
 */
export function buildMissingGenreListingMetadata(
  genreId: string,
  gridType: GenreListingGridType,
): Metadata {
  const cfg = typeMapping[gridType];
  const path = `${cfg.href}/genre/${genreId}`;
  const pageTitle = `${cfg.label.ja}ジャンル（見つかりません）`;
  const description = trimMetaDescription(
    `指定の${cfg.label.ja}ジャンルは見つかりませんでした。` +
      `${cfg.label.ja}の人気ジャンル一覧から作品を探せます。` +
      "サンプル・レビュー付きの一覧も用意しています。",
    120,
  );
  return {
    ...generatePageMeta({ pageTitle, path, description }).metadata,
    robots: { index: false, follow: false },
  };
}
