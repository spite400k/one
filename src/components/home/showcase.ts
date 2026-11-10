// トップページ「ダークシアター・ショーケース」用の共通型と変換ヘルパー
import type { DMMItem } from "@/types/dmm";
import type { WeeklyRankingItem } from "@/lib/ranking";

export type ShowcaseItem = {
  content_id: string;
  title: string;
  rank: number;
  /** カード用（小） */
  image: string | null;
  /** ヒーロー用（大） */
  imageLarge: string | null;
  /** サイト内詳細ページ */
  href: string;
  affiliateUrl?: string;
  price?: number;
  reviewAverage?: number;
  reviewCount?: number;
  isNew?: boolean;
  rankDiff?: number | null;
};

export type ShowcaseShelf = {
  key: string;
  /** タブ表示用の短いラベル */
  label: string;
  rankingHref: string;
  /** フロア一覧（例: /videoa） */
  floorHref: string;
  /** ジャンル週間ハブ（例: /videoa/genre/weekly） */
  genreWeeklyHref: string;
  items: ShowcaseItem[];
};

/** image_small_url は string / string[] / "[]" が混在するため正規化する */
export function pickImage(
  raw: string | string[] | null | undefined
): string | null {
  if (!raw || raw === "[]") return null;
  if (Array.isArray(raw)) return raw[0] ?? null;
  return raw;
}

export function fromWeeklyItem(
  item: WeeklyRankingItem,
  baseHref: string,
  fallbackRank: number
): ShowcaseItem {
  return {
    content_id: item.content_id,
    title: item.title,
    rank: item.rank ?? fallbackRank,
    image: pickImage(item.image_small_url) ?? item.image_large_url ?? null,
    imageLarge: item.image_large_url ?? pickImage(item.image_small_url),
    href: `${baseHref}/${item.content_id}`,
    affiliateUrl: item.affiliate_url,
    price: item.price,
    reviewAverage: item.review_average ?? item.avg_rating,
    reviewCount: item.review_count,
    isNew: item.is_new,
    rankDiff: item.rank_diff,
  };
}

const NEW_BADGE_DAYS = 7;

export function fromDMMItem(
  item: DMMItem,
  baseHref: string,
  index: number
): ShowcaseItem {
  const posted = item.posted_at ?? item.created_at;
  const isNew = posted
    ? Date.now() - new Date(posted).getTime() <
      NEW_BADGE_DAYS * 24 * 60 * 60 * 1000
    : false;

  return {
    content_id: item.content_id,
    title: item.title,
    rank: index + 1,
    image: pickImage(item.image_small_url) ?? item.image_large_url ?? null,
    imageLarge: item.image_large_url ?? pickImage(item.image_small_url),
    href: `${baseHref}/${item.content_id}`,
    affiliateUrl: item.affiliate_url,
    price: item.price,
    reviewAverage: item.review_average,
    reviewCount: item.review_count,
    isNew,
    rankDiff: null,
  };
}
