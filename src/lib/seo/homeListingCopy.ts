import type { SiteConfig } from "@/types/siteConfig";

const SIDEBAR_LABEL_JA: Record<string, string> = {
  genres: "ジャンル",
  makers: "メーカー",
  series: "シリーズ",
  actresses: "女優",
  directors: "監督",
};

/** ホーム一覧 intro 用の絞り込み文言（sidebar 設定に追随） */
export function buildHomeListingFacetLabel(
  config: SiteConfig,
): string {
  const parts = config.filters.sidebar
    .map((key) => SIDEBAR_LABEL_JA[key])
    .filter(Boolean);
  return parts.length > 0 ? parts.join("・") : "各種条件";
}

/** ホーム一覧 intro 用の詳細誘導文（フロアに応じてサンプル表現を切替） */
export function buildHomeListingDetailHint(
  config: SiteConfig,
): string {
  const floor = config.dmm.floor;
  if (
    floor === "comic" ||
    floor === "digital_doujin" ||
    floor === "photo"
  ) {
    return "詳細ページのサンプルやあらすじを確認したうえで購入へ進めます。";
  }
  return "詳細ページの無料サンプルを確認したうえで購入・視聴へ進めます。";
}
